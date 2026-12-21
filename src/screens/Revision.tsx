// Séance de révision, ou entraînement (toutes les cartes du choix, même pas encore dues), selon le choix fait avant (ChoixRevision). Les deux font bouger les notes.
import { useEffect, useRef, useState } from 'react'
import { FeedbackButton } from '../components/Feedback'
import { SilentButton } from '../components/SilentButton'
import { Barre, Note } from '../components/ui'
import { Reprise, type Fini } from '../exercises/Exercices'
import { ComprendreMot, EcrireMot, QuestionForme, QuestionPhrase, TraduireMot, TraduirePhrase } from '../exercises/Questions'
import { LECON_PAR_ID, MOT_PAR_ID } from '../data/lecons'
import { logAction, setPage, setWhere } from '../lib/feedback'
import { preparerSons } from '../lib/fete'
import { REPRISES } from '../lib/parcours'
import { stopSpeaking } from '../lib/speech'
import type { Verdict } from '../lib/juger'
import { aRevoir, entrainement, question, reviser, type Lettre, type Question, type Resultat } from '../lib/srs'
import { bumpDay, getState } from '../lib/store'
import { FinRevision } from './Fin'

/** Cartes d'un entraînement libre, selon la durée choisie (« Tout » : toutes les cartes du choix). */
export const cartesEntrainement = (minutes: number) => (minutes ? minutes * 4 : Infinity)

/** Petite erreur : accent oublié ou une lettre de travers. Grosse : autre mot, rien, mauvais choix. */
export const resultat = (v: Verdict, aide: boolean): Resultat => (v === 'faux' ? 'grosse' : v === 'juste' ? (aide ? 'aide' : 'bien') : 'petite')
const nomCarte = (cle: string) => (cle[0] === 'g' ? LECON_PAR_ID[cle.slice(2)]?.titre : MOT_PAR_ID[cle.slice(2)]?.id) ?? ''

export function Revision({ libre, onFermer }: { libre: boolean; onFermer: () => void }) {
  const [choix] = useState(() => getState().settings.revision)
  // `bis` : nombre d'erreurs déjà faites sur cette carte. Elle revient à la fin de la séance, comme sur Duolingo,
  // sans changer encore son calendrier : seule la première réponse compte pour lui.
  const [file, setFile] = useState<{ q: Question; bis: number }[]>(() => {
    const s = getState()
    return (libre ? entrainement(s, cartesEntrainement(choix.minutes), Math.random, choix) : aRevoir(s, Date.now(), choix)).map((k) => ({ q: question(k, s, Math.random, choix), bis: 0 }))
  })
  const [i, setI] = useState(0)
  // « Je ne peux pas écouter maintenant » : les cartes d'écoute deviennent des cartes de lecture jusqu'à la fin de la séance
  const [sansEcoute, setSansEcoute] = useState(false)
  const [bonnes, setBonnes] = useState(0)
  const [premieres, setPremieres] = useState(0)
  // Dernière note qui a bougé, montrée un instant en haut : « vala D → C »
  const [change, setChange] = useState<{ n: number; nom: string; mot: boolean; avant: Lettre | null; apres: Lettre } | null>(null)
  const debut = useRef(Date.now())
  const temps = useRef(0)
  useEffect(() => {
    setPage(libre ? 'Entraînement' : 'Révisions', { state: { ...choix } })
    const annuler = preparerSons()
    return () => { annuler(); stopSpeaking() }
  }, [libre])
  const e = file[i]
  useEffect(() => {
    debut.current = Date.now()
    if (e) setWhere({ exercise: e.q.type, word: e.q.cle, state: {} })
  }, [i])

  if (!e) return <FinRevision bonnes={bonnes} total={premieres} ms={temps.current} libre={libre} onFermer={onFermer} />

  const fini: Fini = (v, aide) => {
    stopSpeaking()
    const ms = Math.min(120_000, Date.now() - debut.current)
    temps.current += ms
    const juste = v === 'juste' || v === 'accent'
    if (!e.bis) {
      setPremieres((n) => n + 1)
      if (juste) setBonnes((n) => n + 1)
      // Révision comme entraînement : la note bouge. Seule la révision compte pour la limite du jour.
      const r = reviser(e.q.cle, resultat(v, aide), Date.now(), !libre)
      setChange({ n: i, nom: nomCarte(e.q.cle), mot: e.q.cle[0] === 'm', ...r })
    }
    bumpDay({ ms })
    let suite = [...file]
    if (!juste && e.bis < REPRISES) suite.push({ q: e.q, bis: e.bis + 1 })
    // Durée écoulée : on garde seulement les erreurs à reprendre
    if (choix.minutes && temps.current >= choix.minutes * 60_000) suite = [...suite.slice(0, i + 1), ...suite.slice(i + 1).filter((x) => x.bis > 0)]
    setFile(suite)
    setI(i + 1)
  }
  const q = e.q
  return (
    <div className="plein">
      <Barre part={i / file.length} onFermer={onFermer} droite={<><SilentButton /><FeedbackButton /></>} />
      {e.bis > 0 && <p className="bis">Erreur précédente</p>}
      {change && change.avant !== change.apres && (
        <p className="change-note" key={change.n} role="status">
          <span className={change.mot ? 'hv' : ''}>{change.nom}</span>
          {change.avant && <><Note lettre={change.avant} /><span aria-hidden="true">→</span></>}
          <Note lettre={change.apres} />
        </p>
      )}
      <Reprise.Provider value={e.bis < REPRISES}>
        <div className="etape" key={i}>
          {q.type === 'ecrire' && <EcrireMot mot={q.mot} onFini={fini} />}
          {q.type === 'comprendre' && <ComprendreMot mot={q.mot} oreille={q.oreille && !sansEcoute} choix={q.choix} pasEcoute={() => { logAction('je ne peux pas écouter'); setSansEcoute(true) }} onFini={fini} />}
          {q.type === 'forme' && <QuestionForme forme={q.forme} onFini={fini} />}
          {q.type === 'phrase' && <QuestionPhrase lecon={q.lecon} i={q.i} onFini={fini} />}
          {q.type === 'francais' && <TraduireMot mot={q.mot} onFini={fini} />}
          {q.type === 'inverse' && <TraduirePhrase lecon={q.lecon} i={q.i} onFini={fini} />}
        </div>
      </Reprise.Provider>
    </div>
  )
}
