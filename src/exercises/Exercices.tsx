// Les exercices : taper en valyrien (Saisie) ou en français (SaisieFr), choisir (Choix). Chacun appelle `onFini` une fois la réponse lue.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/icons'
import { Ecouter, PhraseTouche } from '../components/ui'
import { MOTS, MOT_PAR_ID } from '../data/lecons'
import { addFeedback, noteState } from '../lib/feedback'
import type { JugementFr } from '../lib/francais'
import { doubler, indices, juger, normaliser, type Jugement, type Verdict } from '../lib/juger'
import { autoSpeak, stopSpeaking } from '../lib/speech'

export type Fini = (verdict: Verdict, aide: boolean) => void

/** Une réponse fausse sera-t-elle reposée plus loin ? Le dire tout de suite, comme sur Duolingo. */
export const Reprise = createContext(false)
function Reposee() {
  return useContext(Reprise) ? <p className="reposee">On la reposera à la fin.</p> : null
}

const TOUCHES = ['ā', 'ē', 'ī', 'ō', 'ū', 'ȳ', 'ñ']
const sens = (fr: string) => fr.replace(/\(.*?\)/g, '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)

/** Un autre mot des leçons qui a le même sens : pas faux, mais ce n'est pas celui qu'on cherche. */
function autreMot(tape: string, cible: string | undefined): string | null {
  if (!cible) return null
  const m = MOTS.find((x) => normaliser(x.id) === normaliser(tape))
  const c = MOT_PAR_ID[cible]
  return m && c && m.id !== c.id && sens(m.fr).some((s) => sens(c.fr).includes(s)) ? m.id : null
}

export function Saisie({ titre, consigne, reponse, mot, indice = false, son, pasEcoute, onFini }: {
  titre: string
  consigne: ReactNode
  /** au format de juger.ts */
  reponse: string
  /** mot demandé seul : permet de repérer un synonyme */
  mot?: string
  /** bouton « Indice » : les mots de base de la phrase */
  indice?: boolean
  /** dictée : texte à écouter */
  son?: string
  /** bouton « Je ne peux pas écouter maintenant » */
  pasEcoute?: () => void
  onFini: Fini
}) {
  const [texte, setTexte] = useState('')
  const [j, setJ] = useState<Jugement | null>(null)
  const [aide, setAide] = useState(false)
  const [avis, setAvis] = useState('')
  const champ = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (son) autoSpeak(son)
    // au premier affichage seulement
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function inserer(c: string) {
    const el = champ.current
    const [a, b] = [el?.selectionStart ?? texte.length, el?.selectionEnd ?? texte.length]
    setTexte(texte.slice(0, a) + c + texte.slice(b))
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(a + 1, a + 1)
    })
  }

  function verifier() {
    if (j || !texte.trim()) return
    const autre = autreMot(texte, mot)
    if (autre) {
      setAvis(`${autre} va aussi pour ce sens, mais ici on cherche un autre mot.`)
      return
    }
    const r = juger(texte, reponse)
    noteState({ tape: texte, attendu: r.modele, verdict: r.verdict })
    setAvis('')
    setJ(r)
    champ.current?.blur()
    autoSpeak(r.modele)
  }

  return (
    <div className="exo">
      <p className="exo-titre">{titre}</p>
      <div className="exo-consigne">{consigne}</div>
      {son && (
        <div className="dictee">
          <Ecouter texte={son} grand />
          <Ecouter texte={son} lent />
        </div>
      )}
      <form className="saisie" onSubmit={(e) => { e.preventDefault(); verifier() }}>
        <input
          ref={champ}
          className={'champ hv' + (j ? ` ${j.verdict}` : '')}
          value={texte}
          readOnly={!!j}
          onChange={(e) => { setTexte(doubler(e.target.value)); setAvis('') }}
          placeholder="En valyrien"
          aria-label="Ta réponse en valyrien"
          autoFocus
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
        />
        {!j && (
          <>
            <div className="touches" aria-label="Lettres spéciales">
              {TOUCHES.map((c) => (
                <button key={c} type="button" className="touche hv" onPointerDown={(e) => e.preventDefault()} onClick={() => inserer(c)}>{c}</button>
              ))}
            </div>
            {avis && <p className="avis">{avis}</p>}
            {aide && (
              <p className="indice">
                {indices(reponse).map((x) => (
                  <span key={x.mot}><b className="hv">{x.mot}</b> {x.fr}</span>
                ))}
              </p>
            )}
            <div className="exo-boutons">
              {indice && !aide && (
                <button type="button" className="btn discret" onPointerDown={(e) => e.preventDefault()} onClick={() => setAide(true)}><Icon name="bulb" size={18} /> Indice</button>
              )}
              <button type="submit" className="btn principal" onPointerDown={(e) => e.preventDefault()} disabled={!texte.trim()}>Vérifier</button>
            </div>
            <button type="button" className="lien" onPointerDown={(e) => e.preventDefault()} onClick={() => { const r = juger('', reponse); setJ(r); champ.current?.blur(); autoSpeak(r.modele) }}>Je ne sais pas</button>
            {pasEcoute && <PasEcoute onClick={pasEcoute} />}
          </>
        )}
      </form>
      {j && <Retour j={j} vide={!texte.trim()} onSuite={() => onFini(j.verdict, aide)} onFrappe={texte.trim() && j.verdict !== 'juste' ? () => onFini('juste', aide) : undefined} />}
    </div>
  )
}

const BRAVO = ['Bien !', 'Parfait !', 'Exactement !', 'Très bien !']

function Retour({ j, vide, onSuite, onFrappe }: { j: Jugement; vide: boolean; onSuite: () => void; onFrappe?: () => void }) {
  const [bravo] = useState(() => BRAVO[Math.floor(Math.random() * BRAVO.length)])
  return (
    <div className={`retour ${j.verdict}`} role="status">
      <div className="retour-tete">
        <b>{j.verdict === 'juste' ? bravo : j.verdict === 'accent' ? 'Presque : un accent' : j.verdict === 'presque' ? 'Presque : une lettre' : vide ? 'La réponse' : 'Pas tout à fait'}</b>
        <Ecouter texte={j.modele} />
      </div>
      <p className="retour-modele"><PhraseTouche hv={j.modele} /></p>
      {j.verdict !== 'juste' && !vide && j.detail.length > 1 && (
        <p className="retour-detail hv" aria-label="Comparaison mot à mot">
          {j.detail.map((d, i) => <span key={i} className={`m-${d.etat}`}>{d.mot}</span>)}
        </p>
      )}
      {j.aide && <p className="retour-aide">{j.aide}</p>}
      {(j.verdict === 'faux' || j.verdict === 'presque') && <Reposee />}
      <div className="exo-boutons">
        {onFrappe && <button className="btn discret" onClick={onFrappe}>Faute de frappe</button>}
        <button className="btn principal" autoFocus onClick={onSuite}>Continuer</button>
      </div>
    </div>
  )
}

/** Comme sur Duolingo : passe l'exercice d'écoute, sans erreur, et les suivants jusqu'à la fin de la séance. */
function PasEcoute({ onClick }: { onClick: () => void }) {
  return <button type="button" className="lien" onPointerDown={(e) => e.preventDefault()} onClick={() => { stopSpeaking(); onClick() }}>Je ne peux pas écouter maintenant</button>
}

export function Choix({ titre, consigne, son, options, bon, apres, pasEcoute, onFini }: {
  titre: string
  consigne: ReactNode
  son?: string
  /** bouton « Je ne peux pas écouter maintenant » */
  pasEcoute?: () => void
  options: { id: string; vue: ReactNode }[]
  bon: string
  /** montré après la réponse */
  apres?: ReactNode
  onFini: Fini
}) {
  const [pris, setPris] = useState<string | null>(null)
  useEffect(() => {
    if (son) autoSpeak(son)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const juste = pris === bon
  return (
    <div className="exo">
      <p className="exo-titre">{titre}</p>
      <div className="exo-consigne">{consigne}</div>
      <div className="choix">
        {options.map((o) => (
          <button
            key={o.id}
            className={'option' + (pris ? (o.id === bon ? ' juste' : o.id === pris ? ' faux' : ' eteint') : '')}
            disabled={!!pris}
            onClick={() => { setPris(o.id); noteState({ choisi: o.id, attendu: bon }) }}
          >
            {o.vue}
          </button>
        ))}
      </div>
      {!pris && pasEcoute && <PasEcoute onClick={pasEcoute} />}
      {pris && (
        <div className={`retour ${juste ? 'juste' : 'faux'}`} role="status">
          <div className="retour-tete"><b>{juste ? 'Bien !' : 'Pas tout à fait'}</b></div>
          {apres}
          {!juste && <Reposee />}
          <div className="exo-boutons"><button className="btn principal" autoFocus onClick={() => onFini(juste ? 'juste' : 'faux', false)}>Continuer</button></div>
        </div>
      )}
    </div>
  )
}

/**
 * Traduire en français. La correction est souple (voir lib/francais.ts) ; si une bonne traduction est refusée,
 * « J’avais juste » la compte juste et l'envoie dans les retours, pour l'ajouter aux réponses acceptées.
 */
export function SaisieFr({ titre, consigne, son, juger, signal, onFini }: {
  titre: string
  consigne: ReactNode
  /** texte valyrien lu au début */
  son?: string
  juger: (saisie: string) => JugementFr
  /** ce qui était demandé, pour le retour « J’avais juste » */
  signal: string
  onFini: Fini
}) {
  const [texte, setTexte] = useState('')
  const [j, setJ] = useState<JugementFr | null>(null)
  const [vide, setVide] = useState(false)
  const [bravo] = useState(() => BRAVO[Math.floor(Math.random() * BRAVO.length)])
  const champ = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (son) autoSpeak(son)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function verifier(rien: boolean) {
    if (j || (!rien && !texte.trim())) return
    const r = juger(rien ? '' : texte)
    const fin = rien ? { ...r, juste: false, frappe: '' } : r
    noteState({ tape: texte, attendu: r.modele, juste: fin.juste })
    setVide(rien)
    setJ(fin)
    champ.current?.blur()
  }

  function avaisJuste() {
    addFeedback('valyrien', `Traduction refusée mais juste : « ${texte.trim()} » pour « ${signal} » (réponse : ${j?.modele})`)
    onFini('juste', false)
  }

  return (
    <div className="exo">
      <p className="exo-titre">{titre}</p>
      <div className="exo-consigne">{consigne}</div>
      <form className="saisie" onSubmit={(e) => { e.preventDefault(); verifier(false) }}>
        <input
          ref={champ}
          className={'champ fr' + (j ? (j.juste ? ' juste' : ' faux') : '')}
          value={texte}
          readOnly={!!j}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="En français"
          aria-label="Ta réponse en français"
          lang="fr"
          autoFocus
          autoCapitalize="sentences"
          autoComplete="off"
          enterKeyHint="done"
        />
        {!j && (
          <>
            <div className="exo-boutons">
              <button type="submit" className="btn principal" onPointerDown={(e) => e.preventDefault()} disabled={!texte.trim()}>Vérifier</button>
            </div>
            <button type="button" className="lien" onPointerDown={(e) => e.preventDefault()} onClick={() => verifier(true)}>Je ne sais pas</button>
          </>
        )}
      </form>
      {j && (
        <div className={`retour ${j.juste ? 'juste' : 'faux'}`} role="status">
          <div className="retour-tete">
            <b>{j.juste ? (j.frappe ? 'Bien, à une lettre près' : bravo) : vide ? 'La réponse' : 'Pas tout à fait'}</b>
            {son && <Ecouter texte={son} />}
          </div>
          <p className="retour-modele">{j.modele}</p>
          {!j.juste && j.autres.length > 0 && <p className="retour-aide">Aussi juste : {j.autres.join(' ; ')}</p>}
          {!j.juste && <Reposee />}
          <div className="exo-boutons">
            {!j.juste && !vide && <button className="btn discret" onClick={avaisJuste}>J’avais juste</button>}
            <button className="btn principal" autoFocus onClick={() => onFini(j.juste ? 'juste' : 'faux', false)}>Continuer</button>
          </div>
        </div>
      )}
    </div>
  )
}
