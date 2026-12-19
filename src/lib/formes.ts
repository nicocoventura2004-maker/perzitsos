// Exercices de forme : « ēdrugon, à « il » », « vala, à l'objet »… Les réponses viennent toutes des tableaux.
// Chaque leçon cite les siens (ligne « f »), avec les mots déjà vus à ce moment-là.
import { GENRES, LECONS, MOT_PAR_ID, RANG, variantes, type Genre, type Mot } from '../data/lecons'

export type Forme = {
  /** identifiant stable, pour retrouver l'exercice */
  id: string
  mot: string
  fr: string
  /** ce qu'on demande : « à « il » ou « elle » », « l'objet » */
  demande: string
  /** réponse au format de juger.ts ; vide pour l'exercice de famille */
  reponse: string
  famille?: Genre
}

const QUI = ['à « je »', 'à « tu »', 'à « il » ou « elle »', 'à « nous »', 'à « vous »', 'à « ils » ou « elles »']
const IRREGULIERS = new Set(['sagon', 'emagon', 'jagon', 'henujagon', 'korigon'])

/** Mots vus jusqu'à une leçon comprise. */
export function motsVus(lecon: string): Mot[] {
  return LECONS.slice(0, RANG[lecon] + 1).flatMap((l) => l.mots.map((m) => MOT_PAR_ID[m]))
}

const fini = (m: Mot, ...fins: string[]) => m.fiche.type === 'nom' && fins.some((f) => m.id.endsWith(f))
const toutes = (c: string | undefined) => variantes(c).join(' // ')

function verbes(mots: Mot[], personnes: number[], filtre = (m: Mot) => !IRREGULIERS.has(m.id)): Forme[] {
  return mots
    .filter((m) => m.fiche.temps && filtre(m))
    .flatMap((m) => personnes.map((p) => ({ id: `v${p}:${m.id}`, mot: m.id, fr: m.fr, demande: QUI[p], reponse: toutes(m.fiche.temps!.Present[p]) })))
}

function noms(mots: Mot[], cas: number, nombre: number, ...fins: string[]): Forme[] {
  const demande = cas ? (nombre ? 'objet, au pluriel' : 'objet, au singulier') : 'sujet, au pluriel'
  return mots.filter((m) => fini(m, ...fins) && m.fiche.cas?.[cas]?.[nombre]).map((m) => ({ id: `n${cas}${nombre}:${m.id}`, mot: m.id, fr: m.fr, demande, reponse: toutes(m.fiche.cas![cas][nombre]) }))
}

/** Adjectifs qui vont avec tous les noms (pas qapa, dija ni ēngenka, qui ne se disent que de certaines choses). */
const PAS_PARTOUT = new Set(['qapa', 'dija', 'ēngenka'])
/** Le pluriel du soleil perd son z devant k, p, s et t : rōvyz zaldrīzesse, rōvys perzyssy. */
function devant(adj: string, nom: string): string {
  const v = variantes(adj)
  if (v.length < 2 || !v[0].endsWith('z')) return v[0]
  return /^[kpst]/i.test(nom) ? v.find((x) => x.endsWith('s')) ?? v[0] : v[0]
}

function accords(mots: Mot[], familles: Genre[], choisis: (a: Mot) => boolean, apres = false): Forme[] {
  const adjs = mots.filter((m) => m.fiche.type === 'adjectif' && !PAS_PARTOUT.has(m.id) && choisis(m))
  const ns = mots.filter((m) => m.fiche.type === 'nom' && m.fiche.genre && familles.includes(m.fiche.genre) && !/^(bisy|bony|kesy|kony)$/.test(m.id))
  const out: Forme[] = []
  for (const [i, a] of adjs.entries())
    for (const [j, n] of ns.entries()) {
      // Un quart des paires, réparties : assez pour varier sans exploser le nombre
      const k = (i * 3 + j) % 4
      const [cas, nombre] = [k >> 1, k % 2]
      const col = GENRES.indexOf(n.fiche.genre!) * 2 + nombre
      const nom = variantes(n.fiche.cas![cas][nombre])[0]
      const table = apres ? a.fiche.apres : a.fiche.avant
      const adj = table?.[cas]?.[col]
      if (!nom || !adj) continue
      const role = `${cas ? 'objet' : 'sujet'}, au ${nombre ? 'pluriel' : 'singulier'}`
      out.push({
        id: `a${apres ? 'p' : ''}${cas}${nombre}:${a.id}:${n.id}`,
        mot: apres ? `${n.id} + ${a.id}` : `${a.id} + ${n.id}`,
        fr: apres ? `${n.fr}, ${a.fr}` : `${a.fr}, ${n.fr}`,
        demande: role + (apres ? ', adjectif après' : ''),
        reponse: apres ? `${nom} ${variantes(adj)[0]}` : `${devant(adj, nom)} ${nom}`,
      })
    }
  return out
}

/** Les exercices d'une clé de la ligne « f » d'une leçon, avec les mots connus. */
export function formesDe(cle: string, mots: Mot[]): Forme[] {
  const un = (id: string) => verbes(mots, [0, 1, 2, 3, 4, 5], (m) => m.id === id)
  const familleA = (m: Mot) => m.id.endsWith('a')
  switch (cle) {
    case 'je': return verbes(mots, [0])
    case 'tu': return verbes(mots, [1])
    case 'il': return verbes(mots, [2])
    case 'nous': return verbes(mots, [3])
    case 'vous': return verbes(mots, [4])
    case 'ils': return verbes(mots, [5])
    case 'personnes': return verbes(mots, [0, 1, 2, 3, 4, 5])
    case 'etre': return un('sagon')
    case 'avoir': return un('emagon')
    case 'aller': return [...un('jagon'), ...un('henujagon')]
    case 'pluriel-a': return noms(mots, 0, 1, 'a')
    case 'objet-a': return noms(mots, 1, 0, 'a')
    case 'objet-es': return noms(mots, 1, 0, 'es')
    case 'objet-ys': return noms(mots, 1, 0, 'ys')
    case 'objet-y': return noms(mots, 1, 0, 'y')
    case 'pluriel-s': return noms(mots, 0, 1, 'es', 'ys')
    case 'objet-pluriel': return noms(mots, 1, 1, 'a', 'es', 'ys')
    case 'pluriel-on': return noms(mots, 0, 1, 'on')
    case 'mer': return [...noms(mots, 1, 0, 'ar'), ...noms(mots, 0, 1, 'ar', 'or')]
    case 'pluriel-os': return noms(mots, 0, 1, 'os')
    case 'pluriel-iy': return noms(mots, 0, 1, 'i', 'io', 'y').filter((f) => !/(isy|ony|esy)$/.test(f.mot) || f.mot === 'qilōny')
    case 'pronoms':
      return mots.filter((m) => m.fiche.type === 'pronom').map((m) => ({ id: `p:${m.id}`, mot: m.id, fr: m.fr, demande: 'objet', reponse: m.fiche.cas![1][0] }))
    case 'genre':
      return mots
        .filter((m) => m.fiche.type === 'nom' && m.fiche.genre)
        .map((m) => ({ id: `g:${m.id}`, mot: m.id, fr: m.fr, demande: 'sa famille', reponse: '', famille: m.fiche.genre }))
    case 'adj-lune': return accords(mots, ['lune'], familleA)
    case 'adj-soleil': return accords(mots, ['soleil'], (m) => familleA(m) || m.id.endsWith('z'))
    case 'adj-terre-mer': return accords(mots, ['terre', 'mer'], familleA)
    case 'adj-apres': return accords(mots, GENRES, familleA, true)
    case 'adj-e': return accords(mots, GENRES, (m) => m.id.endsWith('e'))
    case 'adj-tous': return accords(mots, GENRES, () => true)
    case 'ceci': {
      const c = mots.filter((m) => /^(bisy|bony|kesy|kony)$/.test(m.id))
      return [...noms(c, 1, 0, 'y'), ...noms(c, 0, 1, 'y')]
    }
    default: throw new Error(`Exercice de forme inconnu : ${cle}`)
  }
}

/** Tous les exercices de forme d'une leçon. */
export function formesLecon(id: string): Forme[] {
  const l = LECONS[RANG[id]]
  const mots = motsVus(id)
  return l.formes.flatMap((f) => formesDe(f, mots))
}
