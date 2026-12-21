// Avant de réviser ou de s'entraîner : la durée, les notes (F à A), les types d'exercices et l'endroit. Le choix est gardé (settings.revision).
import { useEffect } from 'react'
import { Icon } from '../components/icons'
import { LECONS, VOLCANS } from '../data/lecons'
import { setPage } from '../lib/feedback'
import { Note } from '../components/ui'
import { aRevoir, AIDE_LETTRE, dansChoix, entrainement, lettre, LETTRES, NOM_QUOI } from '../lib/srs'
import { DUREES, QUOI, setState, useAppState, type ChoixRevision as Choix } from '../lib/store'
import { Bascule, Options } from './Reglages'

export function ChoixRevision({ onGo, onFermer }: { onGo: (libre: boolean) => void; onFermer: () => void }) {
  const s = useAppState()
  const choix = s.settings.revision
  const set = (patch: Partial<Choix>) => setState((x) => ({ ...x, settings: { ...x.settings, revision: { ...x.settings.revision, ...patch } } }))
  useEffect(() => setPage('Choix des révisions', { state: { ...choix } }), [choix])

  const faites = LECONS.filter((l) => s.lecons[l.id])
  const volcans = VOLCANS.filter((v) => faites.some((l) => l.volcan === v.n))
  // Un endroit qui n'existe plus (contenu changé) : retour à tout
  const ou = choix.ou === 'tout' || volcans.some((v) => choix.ou === `volcan:${v.n}`) || faites.some((l) => choix.ou === `lecon:${l.id}`) ? choix.ou : 'tout'
  const c = { ...choix, ou }
  const n = aRevoir(s, Date.now(), c).length
  const peutEntrainer = entrainement(s, 1, Math.random, c).length > 0
  // Cartes de chaque note, avec les exercices et l'endroit choisis
  const parLettre = Object.fromEntries(LETTRES.map((x) => [x, 0]))
  for (const k of Object.keys(s.cards)) if (dansChoix(k, s, { quoi: choix.quoi, ou })) parLettre[lettre(s, k)!]++

  return (
    <div className="plein choix-revision">
      <header className="barre">
        <button className="rond" onClick={onFermer} aria-label="Fermer"><Icon name="close" size={22} /></button>
      </header>
      <div className="page-corps">
        <h1>Réviser</h1>
        <section className="bloc">
          <Options nom="Durée" valeur={choix.minutes} options={DUREES.map((m) => [m, m ? `${m} min` : 'Tout'])} change={(minutes) => set({ minutes })} />
        </section>
        <section className="bloc">
          <h2>Notes</h2>
          <div className="choix-notes">
            {LETTRES.map((x) => (
              <button
                key={x}
                className={choix.lettres[x] ? 'on' : ''}
                aria-pressed={choix.lettres[x]}
                aria-label={`Note ${x} : ${AIDE_LETTRE[x]}, ${parLettre[x]} carte${parLettre[x] > 1 ? 's' : ''}`}
                onClick={() => {
                  const lettres = { ...choix.lettres, [x]: !choix.lettres[x] }
                  if (LETTRES.some((y) => lettres[y])) set({ lettres })
                }}
              >
                <Note lettre={x} grand />
                <span>{parLettre[x]}</span>
              </button>
            ))}
          </div>
          <p className="doux petit">F : à revoir demain. A : tient plus de trois mois. Une bonne réponse fait monter, une erreur fait baisser.</p>
        </section>
        <section className="bloc">
          <h2>Quoi</h2>
          {QUOI.map((q) => (
            <Bascule
              key={q}
              nom={NOM_QUOI[q].nom}
              aide={q === 'ecouter' && s.settings.silent ? 'Mode silencieux : l’écoute attend' : NOM_QUOI[q].aide}
              on={choix.quoi[q]}
              change={(v) => {
                const quoi = { ...choix.quoi, [q]: v }
                if (QUOI.some((x) => quoi[x])) set({ quoi })
              }}
            />
          ))}
        </section>
        <section className="bloc">
          <h2>D’où</h2>
          <select className="choix-ou" value={ou} onChange={(e) => set({ ou: e.target.value })} aria-label="D’où">
            <option value="tout">Tout ce que j’ai appris</option>
            {volcans.map((v) => (
              <optgroup key={v.n} label={`Volcan ${v.n} : ${v.titre}`}>
                <option value={`volcan:${v.n}`}>Tout le volcan {v.n}</option>
                {faites.filter((l) => l.volcan === v.n).map((l) => <option key={l.id} value={`lecon:${l.id}`}>{l.titre}</option>)}
              </optgroup>
            ))}
          </select>
        </section>
      </div>
      <div className="choix-go">
        <p className="doux">{n > 0 ? <><b>{n}</b> carte{n > 1 ? 's' : ''} à revoir avec ce choix</> : 'Rien à revoir ici pour l’instant.'}</p>
        {n > 0 ? (
          <button className="btn principal large" onClick={() => onGo(false)}>Réviser</button>
        ) : (
          <button className="btn principal large" disabled={!peutEntrainer} onClick={() => onGo(true)}>S’entraîner</button>
        )}
        {n > 0 && peutEntrainer && <button className="lien" onClick={() => onGo(true)}>S’entraîner plutôt</button>}
        <p className="doux petit">
          Les révisions reviennent juste avant l’oubli. L’entraînement prend toutes les cartes de ces notes, même pas encore dues, les plus faibles d’abord. Dans les deux cas, les notes bougent.
          {!peutEntrainer && ' Rien à entraîner avec ce choix : coche d’autres exercices, ou choisis un autre endroit.'}
        </p>
      </div>
    </div>
  )
}
