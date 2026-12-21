// Séance de révision, ou entraînement libre (qui ne change pas le calendrier), selon le choix fait avant (ChoixRevision).
import { useEffect, useRef, useState } from 'react'
import { FeedbackButton } from '../components/Feedback'
import { SilentButton } from '../components/SilentButton'
import { Barre } from '../components/ui'
import { Reprise, type Fini } from '../exercises/Exercices'
import { ComprendreMot, EcrireMot, QuestionForme, QuestionPhrase, TraduireMot, TraduirePhrase } from '../exercises/Questions'
import { logAction, setPage, setWhere } from '../lib/feedback'
import { preparerSons } from '../lib/fete'
import { REPRISES } from '../lib/parcours'
import { stopSpeaking } from '../lib/speech'
import { aRevoir, entrainement, question, Rating, reviser, type Question } from '../lib/srs'
import { bumpDay, getState } from '../lib/store'
import { FinRevision } from './Fin'

/** Cartes d'un entraînement libre, selon la durée choisie. */
export const cartesEntrainement = (minutes: number) => (minutes ? minutes * 4 : 30)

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
    const juste = v !== 'faux'
    if (!e.bis) {
      setPremieres((n) => n + 1)
      if (juste) setBonnes((n) => n + 1)
      if (libre) bumpDay({ reviews: 1, correct: juste ? 1 : 0, ms })
      else {
        // Accent oublié, ou indice utilisé : la carte revient un peu plus tôt
        reviser(e.q.cle, v === 'faux' ? Rating.Again : v === 'accent' || aide ? Rating.Hard : Rating.Good)
        bumpDay({ ms })
      }
    } else bumpDay({ ms })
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
