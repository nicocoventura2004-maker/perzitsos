// Aujourd'hui : la prochaine leçon, les révisions du jour, la série.
import { useState } from 'react'
import { Dragon, type Humeur } from '../components/Dragon'
import { Flamme } from '../components/Flamme'
import { Icon } from '../components/icons'
import { LECONS, MOTS, MOT_PAR_ID } from '../data/lecons'
import { aRevoir, formatIntervalle, prochaine, prochaineLecon } from '../lib/srs'
import { jourDe, streak, useAppState } from '../lib/store'

const MINUTE_PAR_CARTE = 0.2

/** Le ciel de Valyria derrière Perzītsos : autant de cratères rouges que de volcans réveillés. */
function Paysage() {
  return (
    <svg className="paysage" viewBox="0 0 375 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="cielh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1030" /><stop offset=".62" stopColor="#b23a5c" /><stop offset="1" stopColor="#ff8a66" />
        </linearGradient>
      </defs>
      <rect width="375" height="300" fill="url(#cielh)" />
      <path d="M0 226 L46 176 H62 L112 232 L168 160 H188 L246 238 L296 188 H312 L375 244 V300 H0Z" fill="#8d2f5c" />
      <path d="M168 160 H188 L192 168 C186 176 184 166 179 172 C174 180 172 168 164 166Z" fill="#ff5a3c" />
      <path d="M0 262 C70 236 150 246 220 258 C280 268 330 262 375 250 V300 H0Z" fill="#4a1c50" />
      <path d="M0 284 C90 264 220 292 375 274 V300 H0Z" fill="#2a1030" />
    </svg>
  )
}

export function Accueil({ lecon, reviser, onglet, calendrier }: { lecon: (id: string) => void; reviser: () => void; onglet: (o: 'volcans') => void; calendrier: () => void }) {
  const s = useAppState()
  const [coucou, setCoucou] = useState(0)
  const l = prochaineLecon(s)
  const dues = aRevoir(s)
  const serie = streak(s)
  const jour = jourDe(s)
  const appris = Object.keys(s.appris).filter((m) => MOT_PAR_ID[m]).length
  const enCours = !!l && s.cours?.lecon === l.id && !s.cours.test && s.cours.faites > 0
  const apres = prochaine(s)
  const h = new Date().getHours()
  const humeur: Humeur = h >= 23 || h < 5 ? 'dort' : coucou % 3 === 2 ? 'feu' : 'content'
  const mot = !appris
    ? 'Je suis Perzītsos, «\u00a0petite flamme\u00a0». On réveille le premier volcan\u00a0?'
    : dues.length
      ? `${dues.length} carte${dues.length > 1 ? 's' : ''} à revoir, puis une leçon.`
      : jour.reviews
        ? 'Déjà travaillé aujourd’hui. Encore une leçon\u00a0?'
        : 'Une leçon dure trois minutes.'

  return (
    <div className="ecran accueil">
      <Paysage />
      <header className="tete-accueil">
        <h1>Perzītsos</h1>
        <button className="serie-mini" onClick={calendrier} aria-label={`Série : ${serie} jour${serie > 1 ? 's' : ''}. Ouvrir le calendrier`}><Flamme taille={26} eteinte={!jour.reviews} /> {serie}</button>
      </header>
      <div className="salut">
        <button className={`salut-dragon c${coucou}`} key={coucou} onClick={() => setCoucou(coucou + 1)} aria-label="Perzītsos"><Dragon taille={132} humeur={humeur} /></button>
        <p className="parole">{mot}</p>
      </div>

      {dues.length > 0 && (
        <section className="carte-jour revision">
          <div>
            <p>Révisions</p>
            <h2>{dues.length} carte{dues.length > 1 ? 's' : ''}</h2>
            <p>environ {Math.max(1, Math.round(dues.length * MINUTE_PAR_CARTE))} min</p>
          </div>
          <button className="btn principal" onClick={reviser}>Réviser</button>
        </section>
      )}
      {l ? (
        <section className="carte-jour">
          <div>
            <p>Volcan {l.volcan}, leçon {l.rang}</p>
            <h2>{l.titre}</h2>
            <p>{l.regle}</p>
          </div>
          <button className={'btn ' + (dues.length ? 'second' : 'principal')} onClick={() => lecon(l.id)}>{enCours ? 'Reprendre' : 'Commencer'}</button>
        </section>
      ) : (
        <section className="carte-jour">
          <div><p>Trois volcans réveillés</p><h2>Tout est fait, pour l’instant</h2><p>Les prochains volcans arrivent bientôt.</p></div>
        </section>
      )}
      {dues.length === 0 && appris > 0 && (
        <section className="carte-jour simple">
          <div>
            <h2>Rien à réviser</h2>
            <p>{apres ? `Prochaine révision ${formatIntervalle(apres - Date.now())}.` : ''}</p>
          </div>
          <button className="btn discret" onClick={reviser}>S’entraîner</button>
        </section>
      )}

      <button className="avancee" onClick={() => onglet('volcans')}>
        <span><b>{Object.keys(s.lecons).length}</b> {Object.keys(s.lecons).length > 1 ? 'leçons' : 'leçon'} sur {LECONS.length}</span>
        <span><b>{appris}</b> {appris > 1 ? 'mots' : 'mot'} sur {MOTS.length}</span>
        <Icon name="back" size={18} />
      </button>
    </div>
  )
}
