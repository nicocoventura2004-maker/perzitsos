// Calendrier des séries : ouvert en touchant la flamme (Aujourd'hui, Progrès).
import { useEffect, useState } from 'react'
import { Flamme } from '../components/Flamme'
import { Icon } from '../components/icons'
import { setPage } from '../lib/feedback'
import { avancee, joursFaits, moisCalendrier, premierMois, prochainPalier, record } from '../lib/serie'
import { dayKey, jourDe, streak, useAppState } from '../lib/store'

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const LETTRES = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const jours = (n: number) => `${n} jour${n > 1 ? 's' : ''}`

export function Calendrier({ onFermer }: { onFermer: () => void }) {
  const s = useAppState()
  const [a0, m0] = dayKey().split('-').map(Number)
  const [vu, setVu] = useState<[number, number]>([a0, m0 - 1])
  const [annee, mois] = vu
  const [ap, mp] = premierMois(s)
  const premier = annee < ap || (annee === ap && mois <= mp)
  const dernier = annee === a0 && mois === m0 - 1
  const bouger = (n: number) => setVu(([a, m]) => [a + Math.floor((m + n) / 12), (m + n + 12) % 12])
  const serie = streak(s)
  const rec = Math.max(record(s), serie)
  const nb = joursFaits(s)
  useEffect(() => setPage('Calendrier des séries', { state: { serie, record: rec } }), [serie, rec])

  return (
    <div className="plein calendrier">
      <header className="barre">
        <button className="rond" onClick={onFermer} aria-label="Fermer"><Icon name="close" size={22} /></button>
      </header>
      <div className="page-corps">
        <div className="cal-tete">
          <Flamme taille={64} eteinte={!jourDe(s).reviews} />
          <div>
            <h1>{serie ? `${jours(serie)} de suite` : 'Pas de série en cours'}</h1>
            <p className="doux">{jourDe(s).reviews ? 'Série du jour gagnée.' : serie ? 'Fais une leçon ou une révision aujourd’hui pour la garder.' : 'Une leçon ou une révision aujourd’hui la lance.'}</p>
          </div>
        </div>
        <div className="cal-chiffres">
          <div className="bloc"><b>{rec}</b><span>{rec > 1 ? 'jours de suite' : 'jour de suite'}, ton record</span></div>
          <div className="bloc"><b>{nb}</b><span>{nb > 1 ? 'jours travaillés' : 'jour travaillé'} en tout</span></div>
        </div>
        <section className="bloc cal-mois">
          <div className="cal-nav">
            <button className="rond" onClick={() => bouger(-1)} disabled={premier} aria-label="Mois d’avant"><Icon name="back" size={20} /></button>
            <h2>{MOIS[mois]} {annee}</h2>
            <button className="rond suivant" onClick={() => bouger(1)} disabled={dernier} aria-label="Mois d’après"><Icon name="back" size={20} /></button>
          </div>
          <div className="cal-grille">
            {LETTRES.map((l, i) => <span key={'l' + i} className="cal-lettre">{l}</span>)}
            {moisCalendrier(s, annee, mois).map((c, i) =>
              c ? (
                <span key={i} className={'cal-jour' + (c.fait ? ' fait' : '') + (c.aujourdhui ? ' auj' : '') + (c.futur ? ' futur' : '') + (c.lieAvant ? ' lie-avant' : '') + (c.lieApres ? ' lie-apres' : '')} aria-label={`${c.jour} ${MOIS[mois]}${c.fait ? ', travaillé' : ''}`}>
                  <i>{c.jour}</i>
                </span>
              ) : <span key={i} />,
            )}
          </div>
        </section>
        <section className="bloc palier">
          <p><span>Prochain palier</span><b>{jours(prochainPalier(serie))}</b></p>
          <div className="jauge"><span style={{ width: `${Math.max(0.04, avancee(serie)) * 100}%` }} /></div>
        </section>
      </div>
    </div>
  )
}
