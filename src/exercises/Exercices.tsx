// Les exercices : taper (Saisie), choisir (Choix). Chacun appelle `onFini` une fois la réponse lue.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/icons'
import { Ecouter, PhraseTouche } from '../components/ui'
import { MOTS, MOT_PAR_ID } from '../data/lecons'
import { noteState } from '../lib/feedback'
import { doubler, indices, juger, normaliser, type Jugement, type Verdict } from '../lib/juger'
import { autoSpeak } from '../lib/speech'

export type Fini = (verdict: Verdict, aide: boolean) => void

const TOUCHES = ['ā', 'ē', 'ī', 'ō', 'ū', 'ȳ', 'ñ']
const sens = (fr: string) => fr.replace(/\(.*?\)/g, '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)

/** Un autre mot des leçons qui a le même sens : pas faux, mais ce n'est pas celui qu'on cherche. */
function autreMot(tape: string, cible: string | undefined): string | null {
  if (!cible) return null
  const m = MOTS.find((x) => normaliser(x.id) === normaliser(tape))
  const c = MOT_PAR_ID[cible]
  return m && c && m.id !== c.id && sens(m.fr).some((s) => sens(c.fr).includes(s)) ? m.id : null
}

export function Saisie({ titre, consigne, reponse, mot, indice = false, son, onFini }: {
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
        <b>{j.verdict === 'juste' ? bravo : j.verdict === 'accent' ? 'Presque : un accent' : vide ? 'La réponse' : 'Pas tout à fait'}</b>
        <Ecouter texte={j.modele} />
      </div>
      <p className="retour-modele"><PhraseTouche hv={j.modele} /></p>
      {j.verdict !== 'juste' && !vide && j.detail.length > 1 && (
        <p className="retour-detail hv" aria-label="Comparaison mot à mot">
          {j.detail.map((d, i) => <span key={i} className={`m-${d.etat}`}>{d.mot}</span>)}
        </p>
      )}
      {j.aide && <p className="retour-aide">{j.aide}</p>}
      <div className="exo-boutons">
        {onFrappe && <button className="btn discret" onClick={onFrappe}>Faute de frappe</button>}
        <button className="btn principal" autoFocus onClick={onSuite}>Continuer</button>
      </div>
    </div>
  )
}

export function Choix({ titre, consigne, son, options, bon, apres, onFini }: {
  titre: string
  consigne: ReactNode
  son?: string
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
      {pris && (
        <div className={`retour ${juste ? 'juste' : 'faux'}`} role="status">
          <div className="retour-tete"><b>{juste ? 'Bien !' : 'Pas tout à fait'}</b></div>
          {apres}
          <div className="exo-boutons"><button className="btn principal" autoFocus onClick={() => onFini(juste ? 'juste' : 'faux', false)}>Continuer</button></div>
        </div>
      )}
    </div>
  )
}
