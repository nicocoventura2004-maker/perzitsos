/**
 * Script Google pour Perzītsos : range les feedbacks de l'app dans le tableau, envoie le rapport par e-mail
 * au propriétaire du tableau, et garde une sauvegarde de la progression (onglet « Sauvegardes »),
 * retrouvée avec le code du téléphone. Aucune adresse e-mail ici. Mode d'emploi : apps-script/LISEZMOI.md
 *
 * La ligne suivante limite le script à ce seul tableau : il n'a pas accès aux autres fichiers du compte.
 * @OnlyCurrentDoc
 */

var FEUILLE = 'Feedbacks';
var COLONNES = ['id', 'date', 'type', 'page', 'mot', 'exercice', 'message', 'statut', 'contexte'];
var TYPES = { bug: 'Bug', valyrien: 'Valyrien faux', pratique: 'Pas pratique', idee: 'Idée' };
var MAX_CORPS = 2500000; // taille maximale d'un envoi (caractères), sauvegarde comprise
var MAX_CORPS_FEEDBACK = 200000; // taille maximale d'un envoi de feedbacks
var MAX_PAR_ENVOI = 20;
var MAX_PAR_JOUR = 100; // feedbacks acceptés par jour, contre le spam
var MAX_RAPPORTS_PAR_JOUR = 5;
var MAX_TEXTE = 2000;
var MAX_CONTEXTE = 20000;
var SAUVEGARDES = 'Sauvegardes';
var CODE = /^[A-HJ-NP-Z2-9]{8}$/; // code d'un téléphone : 8 lettres ou chiffres, sans I, O, 0 ni 1
var MAX_SAUVEGARDE = 2000000; // taille maximale d'une sauvegarde (caractères)
var MORCEAU = 40000; // une cellule de Google Sheets garde au plus 50 000 caractères
var MAX_SAUVEGARDES_PAR_JOUR = 400;
var MAX_LECTURES_PAR_JOUR = 100;

function doGet() {
  return ContentService.createTextOutput('Perzītsos : le script fonctionne.');
}

/** À lancer une fois dans l'éditeur (« tester » puis Exécuter) : prépare les deux onglets et demande l'autorisation. */
function tester() {
  feuille_();
  sauvegardes_();
  Logger.log('Tout est prêt. Courriels encore possibles aujourd’hui : ' + MailApp.getRemainingDailyQuota());
}

function doPost(e) {
  try {
    var corps = (e && e.postData && e.postData.contents) || '';
    if (corps.length > MAX_CORPS) return reponse_({ ok: false, error: 'envoi trop gros' });
    var data = JSON.parse(corps);
    var verrou = LockService.getScriptLock();
    verrou.waitLock(10000);
    try {
      if (data.action === 'add') {
        if (corps.length > MAX_CORPS_FEEDBACK) return reponse_({ ok: false, error: 'envoi trop gros' });
        return reponse_(ajouter_(data.items));
      }
      if (data.action === 'sauver') return reponse_(sauver_(data.code, data.donnees));
      if (data.action === 'lire') return reponse_(lire_(data.code));
      if (data.action === 'report') return reponse_(rapport_());
      return reponse_({ ok: false, error: 'action inconnue' });
    } finally {
      verrou.releaseLock();
    }
  } catch (err) {
    return reponse_({ ok: false, error: String((err && err.message) || err) });
  }
}

function reponse_(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}

function feuille_() {
  var classeur = SpreadsheetApp.getActiveSpreadsheet();
  var f = classeur.getSheetByName(FEUILLE);
  if (!f) {
    f = classeur.insertSheet(FEUILLE);
    f.appendRow(COLONNES);
    f.setFrozenRows(1);
  }
  return f;
}

function lignes_(f) {
  var n = f.getLastRow() - 1;
  return n > 0 ? f.getRange(2, 1, n, COLONNES.length).getValues() : [];
}

/** Compteur du jour, pour limiter les abus. */
function compter_(nom, ajout, max) {
  var props = PropertiesService.getScriptProperties();
  var jour = new Date().toISOString().slice(0, 10);
  var garde = String(props.getProperty(nom) || '').split(' ');
  var deja = garde[0] === jour ? Number(garde[1]) : 0;
  if (deja + ajout > max) return false;
  props.setProperty(nom, jour + ' ' + (deja + ajout));
  return true;
}

/** Texte sûr pour une cellule : l'apostrophe empêche Google Sheets d'y lire une formule, un nombre ou une date. */
function texte_(v, max) {
  return "'" + String(v == null ? '' : v).slice(0, max);
}

function ajouter_(items) {
  if (!Array.isArray(items) || !items.length || items.length > MAX_PAR_ENVOI) return { ok: false, error: 'liste invalide' };
  var f = feuille_();
  var connus = {};
  lignes_(f).forEach(function (l) {
    connus[l[0]] = true;
  });
  var nouveaux = items.filter(function (it) {
    return it && typeof it.id === 'string' && /^[\w-]{8,64}$/.test(it.id) && TYPES[it.type] && !connus[it.id];
  });
  // Déjà reçus (renvoi après une coupure réseau) : rien à faire, mais c'est un succès
  if (!nouveaux.length) return { ok: true, ajoutes: 0 };
  if (!compter_('feedbacks', nouveaux.length, MAX_PAR_JOUR)) return { ok: false, error: 'limite du jour atteinte' };
  nouveaux.forEach(function (it) {
    var ctx = it.context || {};
    var ou = ctx.where || {};
    f.appendRow([
      texte_(it.id, 64),
      texte_(it.createdAt, 30),
      TYPES[it.type],
      texte_(ou.page, 80),
      texte_(ou.word, 40),
      texte_(ou.exercise, 40),
      texte_(it.text, MAX_TEXTE),
      'nouveau',
      texte_(JSON.stringify(ctx), MAX_CONTEXTE),
    ]);
  });
  return { ok: true, ajoutes: nouveaux.length };
}

function rapport_() {
  var aTraiter = lignes_(feuille_()).filter(function (l) {
    var statut = String(l[7]).toLowerCase();
    return statut.indexOf('corrig') !== 0 && statut.indexOf('ignor') !== 0;
  });
  if (!aTraiter.length) return { ok: true, envoyes: 0 };
  if (!compter_('rapports', 1, MAX_RAPPORTS_PAR_JOUR)) return { ok: false, error: 'trop de rapports aujourd’hui' };
  var corps = formaterRapport_(aTraiter);
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Perzītsos : ' + aTraiter.length + ' feedback(s) à traiter', corps);
  return { ok: true, envoyes: aTraiter.length };
}

/** Rapport texte, regroupé par page et par mot, à donner tel quel à Claude. */
function formaterRapport_(lignes) {
  var groupes = {};
  lignes.forEach(function (l) {
    var cle = l[3] + (l[4] ? ' · mot ' + l[4] : '');
    (groupes[cle] = groupes[cle] || []).push(l);
  });
  var sortie = ['Rapport Perzītsos : ' + lignes.length + ' feedback(s) à traiter, regroupés par page et par mot.', ''];
  Object.keys(groupes)
    .sort()
    .forEach(function (cle) {
      sortie.push('## ' + cle + ' (' + groupes[cle].length + ')');
      groupes[cle].forEach(function (l) {
        sortie.push('- [' + l[2] + '] ' + String(l[1]).slice(0, 16).replace('T', ' ') + ' · id ' + l[0] + ' · statut ' + l[7]);
        sortie.push('  Message : ' + (l[6] || '(aucun texte)'));
        if (l[5]) sortie.push('  Exercice : ' + l[5]);
        sortie.push('  Contexte : ' + l[8]);
      });
      sortie.push('');
    });
  sortie.push('Pour marquer un feedback comme traité, écris « corrigé » ou « ignoré » dans la colonne statut du tableau.');
  return sortie.join('\n');
}

function sauvegardes_() {
  var classeur = SpreadsheetApp.getActiveSpreadsheet();
  var f = classeur.getSheetByName(SAUVEGARDES);
  if (!f) {
    f = classeur.insertSheet(SAUVEGARDES);
    f.appendRow(['code', 'date', 'taille', 'données (en morceaux)']);
    f.setFrozenRows(1);
  }
  return f;
}

/** Ligne (à partir de 2) du code dans l'onglet des sauvegardes, 0 s'il n'y est pas. */
function ligneDuCode_(f, code) {
  var n = f.getLastRow() - 1;
  if (n < 1) return 0;
  var codes = f.getRange(2, 1, n, 1).getValues();
  for (var i = 0; i < n; i++) if (codes[i][0] === code) return i + 2;
  return 0;
}

/**
 * Garde la sauvegarde d'un téléphone : une ligne par code, remplacée à chaque envoi.
 * Les données sont coupées en morceaux, chacun entouré de « x » : Google Sheets ne le prend
 * alors jamais pour un nombre, une date ou une formule, et ne retire aucune espace.
 */
function sauver_(code, donnees) {
  if (typeof code !== 'string' || !CODE.test(code)) return { ok: false, error: 'code invalide' };
  if (typeof donnees !== 'string' || !donnees.length || donnees.length > MAX_SAUVEGARDE) return { ok: false, error: 'sauvegarde invalide' };
  if (!compter_('sauvegardes', 1, MAX_SAUVEGARDES_PAR_JOUR)) return { ok: false, error: 'limite du jour atteinte' };
  var f = sauvegardes_();
  var ligne = ligneDuCode_(f, code);
  if (ligne) {
    var largeur = f.getLastColumn();
    if (largeur > 3) f.getRange(ligne, 4, 1, largeur - 3).clearContent();
  } else {
    ligne = f.getLastRow() + 1;
  }
  var valeurs = [code, new Date().toISOString(), donnees.length];
  for (var i = 0; i < donnees.length; i += MORCEAU) valeurs.push('x' + donnees.slice(i, i + MORCEAU) + 'x');
  f.getRange(ligne, 1, 1, valeurs.length).setValues([valeurs]);
  return { ok: true, date: valeurs[1] };
}

/** Rend la sauvegarde d'un code, pour la remettre sur un téléphone. */
function lire_(code) {
  if (typeof code !== 'string' || !CODE.test(code)) return { ok: false, error: 'code invalide' };
  if (!compter_('lectures', 1, MAX_LECTURES_PAR_JOUR)) return { ok: false, error: 'limite du jour atteinte' };
  var f = sauvegardes_();
  var ligne = ligneDuCode_(f, code);
  if (!ligne) return { ok: false, error: 'aucune sauvegarde pour ce code' };
  var largeur = f.getLastColumn();
  var cellules = f.getRange(ligne, 1, 1, largeur).getValues()[0];
  var morceaux = [];
  for (var i = 3; i < cellules.length; i++) {
    var m = String(cellules[i]);
    if (m.length < 2) break;
    morceaux.push(m.slice(1, -1));
  }
  var donnees = morceaux.join('');
  if (donnees.length !== Number(cellules[2])) return { ok: false, error: 'sauvegarde abîmée' };
  var date = cellules[1] instanceof Date ? cellules[1].toISOString() : String(cellules[1]);
  return { ok: true, date: date, donnees: donnees };
}
