// Réglages : sons, révisions, copie de la progression, rapport, état hors ligne.
import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from '../components/icons'
import { PHRASE_ESSAI } from '../lib/audio'
import { appliquerSauvegarde, chercherSauvegarde, codeLisible, peutSauvegarder, rienAGarder, sauvegarderEnLigne, useEnLigne, type Trouvee } from '../lib/enLigne'
import { sinceReport, useFeedback, VERSION } from '../lib/feedback'
import { sendReport } from '../lib/feedbackSend'
import { speak } from '../lib/speech'
import { dayKey, exportState, importState, reglage, resetState, useAppState } from '../lib/store'
import { etatHorsLigne, type EtatHorsLigne } from '../lib/update'

export function Bascule({ nom, aide, on, change }: { nom: string; aide?: string; on: boolean; change: (v: boolean) => void }) {
  return (
    <button className="reglage" role="switch" aria-checked={on} onClick={() => change(!on)}>
      <span><b>{nom}</b>{aide && <small>{aide}</small>}</span><i className={on ? 'bascule on' : 'bascule'} />
    </button>
  )
}

export function Options({ nom, aide, valeur, options, change }: { nom: string; aide?: string; valeur: number; options: [number, string][]; change: (v: number) => void }) {
  return (
    <div className="reglage colonne">
      <span><b>{nom}</b>{aide && <small>{aide}</small>}</span>
      <div className="segment">{options.map(([v, t]) => <button key={v} className={v === valeur ? 'on' : ''} aria-pressed={v === valeur} onClick={() => change(v)}>{t}</button>)}</div>
    </div>
  )
}

const Bloc = ({ titre, children }: { titre: string; children: ReactNode }) => <section className="bloc"><h2>{titre}</h2>{children}</section>

const nb = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`
const quand = (iso: string) => (iso ? new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : 'date inconnue')

function EnLigne({ dire }: { dire: (t: string) => void }) {
  const e = useEnLigne()
  const [ouvert, setOuvert] = useState(false)
  const [tape, setTape] = useState('')
  const [cherche, setCherche] = useState(false)
  const [note, setNote] = useState('')
  const [trouvee, setTrouvee] = useState<Trouvee | null>(null)
  const etat = e.envoi ? 'Sauvegarde en cours…'
    : rienAGarder() ? 'La première copie partira après ta première leçon.'
    : e.erreur ? `Pas de sauvegarde pour l’instant. Nouvel essai tout seul plus tard.${e.date ? ` Dernière copie : ${quand(e.date)}.` : ''}`
    : e.date ? `Dernière copie : ${quand(e.date)}.` : 'Pas encore de copie en ligne.'
  async function chercher() {
    setNote('')
    setCherche(true)
    try { setTrouvee(await chercherSauvegarde(tape)) } catch (x) { setNote((x as Error).message) }
    setCherche(false)
  }
  return (
    <>
      <p className="doux">Une copie part en ligne après chaque leçon et chaque révision.</p>
      <p className="code-ligne"><span className="doux">Ton code</span><b>{codeLisible(e.code)}</b></p>
      <p className="doux">Fais-en une capture d’écran : il sert à tout retrouver sur un autre téléphone, ou si tu remets l’icône.</p>
      <p role="status">{etat}</p>
      {e.ancien && <p className="doux">Une copie plus complète est gardée sous le code {codeLisible(e.ancien)}.</p>}
      <div className="exo-boutons">
        <button className="btn discret" disabled={e.envoi || rienAGarder()} onClick={() => void sauvegarderEnLigne(true)}>Sauvegarder</button>
        <button className="btn discret" aria-expanded={ouvert} onClick={() => { setOuvert(!ouvert); setTrouvee(null); setNote('') }}>Récupérer</button>
      </div>
      {ouvert && !trouvee && (
        <div className="confirme">
          <label className="champ-code">Code de la copie
            <input value={tape} onChange={(x) => setTape(x.target.value)} placeholder="ABCD 2345" autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" onKeyDown={(x) => { if (x.key === 'Enter' && tape.trim() && !cherche) void chercher() }} />
          </label>
          {note && <p role="alert">{note}</p>}
          <button className="btn principal large" disabled={!tape.trim() || cherche} onClick={() => void chercher()}>{cherche ? 'Recherche…' : 'Chercher'}</button>
        </div>
      )}
      {ouvert && trouvee && (
        <div className="confirme">
          <p>Copie du {quand(trouvee.date)} : {nb(trouvee.lecons, 'leçon', 'leçons')}, {nb(trouvee.mots, 'mot', 'mots')}, {nb(trouvee.jours, 'jour', 'jours')} de travail. Remplacer ta progression actuelle ?</p>
          <div className="exo-boutons">
            <button className="btn discret" onClick={() => setTrouvee(null)}>Annuler</button>
            <button className="btn principal" onClick={() => {
              try { appliquerSauvegarde(tape, trouvee); setOuvert(false); setTape(''); dire('Progression récupérée.') } catch { setNote('Cette copie est illisible. Rien n’a changé.') }
              setTrouvee(null)
            }}>Remplacer</button>
          </div>
        </div>
      )}
    </>
  )
}

export function Reglages() {
  const s = useAppState()
  const r = s.settings
  useFeedback()
  const attente = sinceReport().length
  const [avis, setAvis] = useState('')
  const [texte, setTexte] = useState<string | null>(null)
  const [efface, setEfface] = useState(false)
  const [etat, setEtat] = useState<EtatHorsLigne | null>(null)
  useEffect(() => {
    const maj = () => void etatHorsLigne().then(setEtat)
    maj()
    const t = setInterval(maj, 3000)
    return () => clearInterval(t)
  }, [])

  async function copier() {
    const nom = `perzitsos-${dayKey()}.json`
    const f = new File([exportState()], nom, { type: 'application/json' })
    try {
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: nom })
        setAvis('Copie enregistrée.')
        return
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(f)
    a.download = nom
    a.click()
    setAvis('Copie enregistrée.')
  }
  function recuperer() {
    try {
      importState(texte ?? '')
      setAvis('Progression récupérée.')
    } catch {
      setAvis('Ce fichier n’est pas une copie de Perzītsos. Rien n’a changé.')
    }
    setTexte(null)
  }
  const pret = etat && etat.module === 'actif' && etat.sonsTotal > 0 && etat.sons >= etat.sonsTotal

  return (
    <div className="ecran reglages">
      <h1>Réglages</h1>
      {avis && <p className="avis" role="status">{avis}</p>}
      <Bloc titre="Sons">
        <Bascule nom="Lecture automatique" aide="Les mots et les phrases se lisent tout seuls" on={r.autoAudio} change={(v) => reglage({ autoAudio: v })} />
        <Bascule nom="Mode silencieux" aide="Aucun son tout seul, pas de dictée" on={r.silent} change={(v) => reglage({ silent: v })} />
        <Options nom="Vitesse de la voix" valeur={r.rate} options={[[0.7, 'Lente'], [0.85, 'Posée'], [1, 'Normale']]} change={(v) => { reglage({ rate: v }); void speak(PHRASE_ESSAI, v) }} />
      </Bloc>
      <Bloc titre="Révisions">
        <Options nom="Cartes par jour au plus" aide="Le reste attend le lendemain" valeur={r.limite} options={[[30, '30'], [60, '60'], [100, '100']]} change={(v) => reglage({ limite: v })} />
      </Bloc>
      <Bloc titre="Ta progression">
        {peutSauvegarder() ? <EnLigne dire={setAvis} /> : <p className="doux">Elle n’existe que sur ce téléphone. Fais-en une copie de temps en temps.</p>}
        <button className="btn discret large" onClick={() => void copier()}>{peutSauvegarder() ? 'Enregistrer un fichier' : 'Enregistrer une copie'}</button>
        <label className="btn discret large fichier">
          {peutSauvegarder() ? 'Récupérer un fichier' : 'Récupérer une copie'}
          <input type="file" accept=".json,application/json,text/plain" onChange={(e) => { const f = e.target.files?.[0]; setAvis(''); void f?.text().then(setTexte); e.target.value = '' }} />
        </label>
        {texte !== null && (
          <div className="confirme">
            <p>Remplacer ta progression actuelle par cette copie ?</p>
            <div className="exo-boutons"><button className="btn discret" onClick={() => setTexte(null)}>Annuler</button><button className="btn principal" onClick={recuperer}>Remplacer</button></div>
          </div>
        )}
      </Bloc>
      <Bloc titre="Tes retours">
        <p className="doux">{attente ? `${attente} retour${attente > 1 ? 's' : ''} à envoyer.` : 'La bulle en haut à droite sert à signaler un problème ou une idée.'}</p>
        {attente > 0 && <button className="btn discret large" onClick={() => void sendReport().then((x) => setAvis(x === 'annule' ? '' : x === 'copie' ? 'Rapport copié : colle-le dans un message.' : 'Rapport envoyé.'))}>Envoyer le rapport</button>}
      </Bloc>
      <Bloc titre="Mode avion">
        {etat ? (
          <p className={pret ? 'ok' : 'doux'}>
            {pret && <Icon name="check" size={18} />} {pret ? 'Tout est sur le téléphone : l’app marche sans réseau.' : etat.module === 'actif' ? `Sons téléchargés : ${etat.sons} sur ${etat.sonsTotal}. Garde l’app ouverte un instant.` : 'L’app n’est pas encore prête pour le mode avion. Rouvre-la avec du réseau.'}
          </p>
        ) : <p className="doux">Vérification…</p>}
      </Bloc>
      <Bloc titre="Tout recommencer">
        {efface ? (
          <div className="confirme">
            <p>Effacer toute ta progression ? Ce sera définitif.</p>
            <div className="exo-boutons"><button className="btn discret" onClick={() => setEfface(false)}>Annuler</button><button className="btn danger" onClick={() => { resetState(); setEfface(false); setAvis('Progression effacée.') }}>Effacer</button></div>
          </div>
        ) : <button className="btn discret large" onClick={() => setEfface(true)}>Remettre à zéro</button>}
      </Bloc>
      <p className="credits">
        Le haut-valyrien a été créé par David J. Peterson pour Game of Thrones et House of the Dragon. Les formes et les mots viennent du wiki Dothraki.org. Les phrases des leçons ont été écrites pour l’app, sauf les répliques qui citent leur épisode. La voix est de synthèse.
        <br />Version {VERSION}
      </p>
    </div>
  )
}
