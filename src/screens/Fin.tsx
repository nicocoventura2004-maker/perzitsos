// Fins de leçon et de révision, réveil d'un volcan, et écran « Série du jour ».
import { useEffect, useState } from 'react'
import { Dragon } from '../components/Dragon'
import { Compte, Confettis, DecorFete, FeuArtifice, useVraiToucher } from '../components/Fete'
import { Flamme } from '../components/Flamme'
import { Ecouter } from '../components/ui'
import { Eruption } from '../components/VolcanDessin'
import { LECON_PAR_ID, leconsDu, MOT_PAR_ID, VOLCANS } from '../data/lecons'
import { sauvegarderApresSession } from '../lib/enLigne'
import { animationsReduites, choisirFete, sonFete } from '../lib/fete'
import { avancee, estPalier, marquerSerieVue, motPalier, palierPrecedent, prochainPalier, semaine } from '../lib/serie'
import { autoSpeak } from '../lib/speech'
import { getState, useAppState } from '../lib/store'

const duree = (ms: number) => `${Math.max(1, Math.round(ms / 60000))} min`

function Chiffres({ liste }: { liste: [string | number, string][] }) {
  return (
    <div className="chiffres">
      {liste.map(([v, t], i) => <div key={t}><b><Compte valeur={v} delai={0.5 + i * 0.15} /></b><span>{t}</span></div>)}
    </div>
  )
}

export function Fin({ bilan, onFermer }: { bilan: { lecon: string; good: number; asked: number; ms: number }; onFermer: () => void }) {
  const l = LECON_PAR_ID[bilan.lecon]
  const [fete] = useState(choisirFete)
  // Le volcan se réveille quand ses douze leçons sont faites, et que celle-ci vient de le compléter
  const [reveil, setReveil] = useState(() => {
    const s = getState()
    const faites = leconsDu(l.volcan).map((x) => s.lecons[x.id]?.at)
    return faites.every(Boolean) && Date.now() - Math.max(...(faites as number[])) < 60_000 && s.lecons[l.id].at === Math.max(...(faites as number[]))
  })
  const [acte, setActe] = useState<'bilan' | 'reveil'>('bilan')
  const t = useVraiToucher(450)
  useEffect(() => { sonFete('fin'); sauvegarderApresSession() }, [])
  if (acte === 'reveil') return <Reveil n={l.volcan} onFermer={onFermer} />
  return (
    <div className="plein centre-tout fin" onPointerDown={t.surPose}>
      <Confettis />
      <div className="scene-fete"><DecorFete fete={fete} /><Dragon taille={180} fete={fete} /></div>
      <h1>Leçon finie !</h1>
      <p className="doux">{l.titre}</p>
      <Chiffres liste={[[`${Math.round((100 * bilan.good) / Math.max(1, bilan.asked))}%`, 'de réussite'], [l.mots.length, 'mots appris'], [duree(bilan.ms), 'de leçon']]} />
      <p className="liste-mots hv">{l.mots.map((m) => MOT_PAR_ID[m].id).join(' · ')}</p>
      <p className="doux petit">Ils reviendront dans tes révisions dès demain.</p>
      <button className="btn principal large" onClick={(e) => { if (!t.accepte(e)) return; if (reveil) { setReveil(false); setActe('reveil') } else onFermer() }}>Continuer</button>
    </div>
  )
}

/** Le volcan tremble, explose à 1,2 s (son et image ensemble), puis le texte monte et la citation est lue. */
function Reveil({ n, onFermer }: { n: number; onFermer: () => void }) {
  const v = VOLCANS[n - 1]
  const t = useVraiToucher(animationsReduites() ? 700 : 3200)
  useEffect(() => {
    sonFete('eruption')
    const m = setTimeout(() => autoSpeak(v.citation), 4600)
    return () => clearTimeout(m)
  }, [v.citation])
  return (
    <div className="plein reveil" onPointerDown={t.surPose}>
      <Eruption />
      <div className="reveil-texte">
        <p className="doux">Volcan {n} réveillé</p>
        <h1>{v.titre}</h1>
        <p className="citation hv">{v.citation} <Ecouter texte={v.citation} /></p>
        <p>{v.traduction}</p>
        <p className="doux petit">{v.source}</p>
        <button className="btn principal large" onClick={(e) => t.accepte(e) && onFermer()}>Continuer</button>
      </div>
    </div>
  )
}

export function FinRevision({ bonnes, total, ms, libre, onFermer }: { bonnes: number; total: number; ms: number; libre: boolean; onFermer: () => void }) {
  const [fete] = useState(choisirFete)
  const t = useVraiToucher(450)
  useEffect(() => { sonFete('fin'); sauvegarderApresSession() }, [])
  return (
    <div className="plein centre-tout fin" onPointerDown={t.surPose}>
      <Confettis />
      <div className="scene-fete"><DecorFete fete={fete} /><Dragon taille={180} fete={fete} /></div>
      <h1>{libre ? 'Bel entraînement !' : 'Révisions finies !'}</h1>
      <Chiffres liste={[[`${Math.round((100 * bonnes) / Math.max(1, total))}%`, 'de réussite'], [total, total > 1 ? 'cartes' : 'carte'], [duree(ms), 'de travail']]} />
      <button className="btn principal large" onClick={(e) => t.accepte(e) && onFermer()}>Continuer</button>
    </div>
  )
}

export function SerieScreen({ n, onFermer }: { n: number; onFermer: () => void }) {
  const s = useAppState()
  const palier = estPalier(n)
  const t = useVraiToucher(500)
  const [plein, setPlein] = useState(false)
  useEffect(() => {
    marquerSerieVue()
    sonFete(palier ? 'palier' : 'serie')
    const m = setTimeout(() => setPlein(true), 900)
    return () => clearTimeout(m)
  }, [palier])
  // Un jour de palier, la barre se remplit jusqu'au bout avant de montrer le suivant
  const suivant = prochainPalier(n)
  return (
    <div className="plein centre-tout fin serie" onPointerDown={t.surPose}>
      {palier && <FeuArtifice />}
      <div className="serie-flamme"><Flamme taille={150} /><b>{n}</b></div>
      <h1>{n > 1 ? `${n} jours de suite` : 'Premier jour'}</h1>
      <p className="doux">{palier ? motPalier(n) : 'Série du jour gagnée.'}</p>
      <div className="semaine">
        {semaine(s).map((j, i) => <span key={i} className={(j.fait ? 'fait' : '') + (j.aujourdhui ? ' auj' : '')}>{j.lettre}</span>)}
      </div>
      <div className="palier">
        <div className="jauge"><span style={{ width: `${(plein ? Math.max(0.04, avancee(n)) : 0) * 100}%` }} /></div>
        <p className="doux petit"><span>{palierPrecedent(n)}</span><span>Prochain palier : {suivant} jours</span></p>
      </div>
      <button className="btn principal large" onClick={(e) => t.accepte(e) && onFermer()}>Continuer</button>
    </div>
  )
}
