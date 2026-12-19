// Séance de révision, ou entraînement libre (qui ne change pas le calendrier).
import { useEffect, useRef, useState } from 'react'
import { FeedbackButton } from '../components/Feedback'
import { SilentButton } from '../components/SilentButton'
import { Barre } from '../components/ui'
import type { Fini } from '../exercises/Exercices'
import { ComprendreMot, EcrireMot, QuestionForme, QuestionPhrase } from '../exercises/Questions'
import { setPage, setWhere } from '../lib/feedback'
import { preparerSons } from '../lib/fete'
import { stopSpeaking } from '../lib/speech'
import { aRevoir, entrainement, question, Rating, reviser, type Question } from '../lib/srs'
import { bumpDay, getState } from '../lib/store'
import { FinRevision } from './Fin'

export function Revision({ libre, onFermer }: { libre: boolean; onFermer: () => void }) {
  // `bis` : nombre de reprises d'une carte ratée. Deux au plus, sans changer encore son calendrier : elle revient demain
  const [file, setFile] = useState<{ q: Question; bis: number }[]>(() => {
    const s = getState()
    return (libre ? entrainement(s) : aRevoir(s)).map((k) => ({ q: question(k, s), bis: 0 }))
  })
  const [i, setI] = useState(0)
  const [bonnes, setBonnes] = useState(0)
  const [total] = useState(file.length)
  const debut = useRef(Date.now())
  const temps = useRef(0)
  useEffect(() => {
    setPage(libre ? 'Entraînement' : 'Révisions')
    const annuler = preparerSons()
    return () => { annuler(); stopSpeaking() }
  }, [libre])
  const e = file[i]
  useEffect(() => {
    debut.current = Date.now()
    if (e) setWhere({ exercise: e.q.type, word: e.q.cle, state: {} })
  }, [i])

  if (!e) return <FinRevision bonnes={bonnes} total={total} ms={temps.current} libre={libre} onFermer={onFermer} />

  const fini: Fini = (v, aide) => {
    stopSpeaking()
    const ms = Math.min(120_000, Date.now() - debut.current)
    temps.current += ms
    const juste = v !== 'faux'
    if (!e.bis) {
      if (juste) setBonnes((n) => n + 1)
      if (libre) bumpDay({ reviews: 1, correct: juste ? 1 : 0, ms })
      else {
        // Accent oublié, ou indice utilisé : la carte revient un peu plus tôt
        reviser(e.q.cle, v === 'faux' ? Rating.Again : v === 'accent' || aide ? Rating.Hard : Rating.Good)
        bumpDay({ ms })
      }
    } else bumpDay({ ms })
    if (!juste && e.bis < 2) setFile((f) => { const g = [...f]; g.splice(Math.min(i + 5, g.length), 0, { q: e.q, bis: e.bis + 1 }); return g })
    setI(i + 1)
  }
  const q = e.q
  return (
    <div className="plein">
      <Barre part={i / file.length} onFermer={onFermer} droite={<><SilentButton /><FeedbackButton /></>} />
      {e.bis > 0 && <p className="bis">Encore une fois</p>}
      <div className="etape" key={i}>
        {q.type === 'ecrire' && <EcrireMot mot={q.mot} onFini={fini} />}
        {q.type === 'comprendre' && <ComprendreMot mot={q.mot} oreille={q.oreille} choix={q.choix} onFini={fini} />}
        {q.type === 'forme' && <QuestionForme forme={q.forme} onFini={fini} />}
        {q.type === 'phrase' && <QuestionPhrase lecon={q.lecon} i={q.i} onFini={fini} />}
      </div>
    </div>
  )
}
