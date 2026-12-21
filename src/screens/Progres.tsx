// Progrès : la série, les mots, les volcans et les quatorze derniers jours.
import { Flamme } from '../components/Flamme'
import { leconsDu, MOTS, MOT_PAR_ID, VOLCANS, VOLCANS_PRETS } from '../data/lecons'
import { prochainPalier } from '../lib/serie'
import { Note } from '../components/ui'
import { lettreMot, LETTRES } from '../lib/srs'
import { dayKey, jourDe, streak, useAppState } from '../lib/store'


export function Progres({ calendrier }: { calendrier: () => void }) {
  const s = useAppState()
  const serie = streak(s)
  const appris = Object.keys(s.appris).filter((m) => MOT_PAR_ID[m])
  const jours = Array.from({ length: 14 }, (_, i) => {
    const k = dayKey(Date.now() - (13 - i) * 86400_000)
    return { k, j: jourDe(s, k) }
  })
  const max = Math.max(10, ...jours.map((x) => x.j.ms / 60000))
  const tous = Object.values(s.days)
  const rep = tous.reduce((a, d) => a + d.reviews, 0)
  const bon = tous.reduce((a, d) => a + d.correct, 0)
  const min = Math.round(tous.reduce((a, d) => a + d.ms, 0) / 60000)
  return (
    <div className="ecran progres">
      <h1>Progrès</h1>
      <button className="bloc serie-bloc" onClick={calendrier}>
        <Flamme taille={54} eteinte={!jourDe(s).reviews} />
        <div><b>{serie} jour{serie > 1 ? 's' : ''} de suite</b><p className="doux">Prochain palier : {prochainPalier(serie)} jours</p></div>
        <span className="voir">Calendrier</span>
      </button>
      <section className="bloc">
        <h2>Les mots</h2>
        <p><b className="gros">{appris.length}</b> appris sur {MOTS.length}</p>
        <div className="barres-force">
          {[...LETTRES].reverse().map((x) => {
            const n = appris.filter((m) => lettreMot(s, m) === x).length
            return <div key={x}><Note lettre={x} /><span className="piste"><i className={`n-${x}`} style={{ width: `${(100 * n) / Math.max(1, appris.length)}%` }} /></span><b>{n}</b></div>
          })}
        </div>
        <p className="doux petit">La note résume la mémoire calculée comme dans Anki. F : à revoir demain. C : tient deux semaines. A : plus de trois mois. Une bonne réponse fait monter, une erreur fait baisser.</p>
      </section>
      <section className="bloc">
        <h2>Les volcans</h2>
        {VOLCANS.slice(0, VOLCANS_PRETS).map((v) => {
          const n = leconsDu(v.n).filter((l) => s.lecons[l.id]).length
          return <div key={v.n} className="ligne-volcan"><span>{v.n}. {v.titre}</span><span className="piste"><i style={{ width: `${(100 * n) / 12}%` }} /></span><b>{n}/12</b></div>
        })}
      </section>
      <section className="bloc">
        <h2>Les 14 derniers jours</h2>
        <div className="jours" role="img" aria-label={`Minutes par jour : ${jours.map((x) => Math.round(x.j.ms / 60000)).join(', ')}`}>
          {jours.map(({ k, j }) => (
            <div key={k}>
              <em>{Math.round(j.ms / 60000) || ''}</em>
              <i style={{ height: `${Math.max(3, (70 * (j.ms / 60000)) / max)}%` }} className={j.reviews ? 'plein-j' : ''} />
              <span>{Number(k.slice(8))}</span>
            </div>
          ))}
        </div>
        <p className="doux petit">Minutes par jour. En tout : {min} min, {rep} réponse{rep > 1 ? 's' : ''}{rep > 0 && `, ${Math.round((100 * bon) / rep)}% justes`}.</p>
      </section>
    </div>
  )
}
