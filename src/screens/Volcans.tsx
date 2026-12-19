// Les volcans : une chaîne de 14 sommets en haut, et le volcan choisi avec ses leçons le long de la lave.
import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/icons'
import { leconsDu, LECON_PAR_ID, VOLCANS, type Lecon } from '../data/lecons'
import { ouverte, prochaineLecon } from '../lib/srs'
import { useAppState } from '../lib/store'

const PAS = 74
const HAUT = 250
// Position de chaque leçon : la lave serpente, plus large vers le bas
const point = (i: number) => ({ x: 170 + (i % 2 ? 1 : -1) * Math.min(62, 26 + i * 6), y: HAUT + i * PAS })

function chemin(n: number): string {
  let d = 'M169 196'
  let [px, py] = [169, 196]
  for (let i = 0; i < n; i++) {
    const { x, y } = point(i)
    d += ` C${px} ${py + (y - py) * 0.55} ${x} ${y - (y - py) * 0.55} ${x} ${y}`
    ;[px, py] = [x, y]
  }
  return d
}

function Chaine({ n, setN, fini }: { n: number; setN: (n: number) => void; fini: (n: number) => boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current?.children[n - 1] as HTMLElement | undefined
    if (el && ref.current) ref.current.scrollLeft = el.offsetLeft - ref.current.clientWidth / 2 + el.clientWidth / 2
  }, [n])
  return (
    <div className="chaine" ref={ref}>
      {VOLCANS.map((v) => (
        <button key={v.n} className={'sommet' + (v.n === n ? ' on' : '') + (fini(v.n) ? ' eveille' : '') + (leconsDu(v.n).length ? '' : ' loin')} onClick={() => setN(v.n)} aria-label={`Volcan ${v.n}, ${v.titre}`} aria-pressed={v.n === n}>
          <svg viewBox="0 0 48 34" width="48" height="34" aria-hidden="true">
            <path d="M3 33 L19 9 H29 L45 33Z" className="s-cone" />
            <path d="M19 9 H29 L31 14 C28 18 26 12 24 16 C22 20 20 14 17 13Z" className="s-lave" />
            <path d="M24 8 C21 5 23 3 24 0 C26 3 27 5 24 8Z" className="s-feu" />
          </svg>
          <span>{v.n}</span>
        </button>
      ))}
    </div>
  )
}

export function Volcans({ ouvrir }: { ouvrir: (id: string) => void }) {
  const s = useAppState()
  const suite = prochaineLecon(s)
  const [n, setN] = useState(suite?.volcan ?? 3)
  const [choisie, setChoisie] = useState<string | null>(null)
  const v = VOLCANS[n - 1]
  const ls = leconsDu(n)
  const faites = ls.filter((l) => s.lecons[l.id]).length
  const fini = (k: number) => leconsDu(k).length > 0 && leconsDu(k).every((l) => s.lecons[l.id])
  const cible: Lecon | null = (choisie && LECON_PAR_ID[choisie]?.volcan === n ? LECON_PAR_ID[choisie] : null) ?? (suite?.volcan === n ? suite : null)
  const courante = useRef<SVGGElement>(null)
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => {
    setChoisie(null)
    // La leçon à faire au milieu de l'écran
    const g = courante.current
    const p = page.current
    if (!p) return
    if (g) p.scrollTop += g.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight * 0.45
    else p.scrollTop = 0
  }, [n])
  const h = HAUT + 11 * PAS + 190

  return (
    <div className="ecran-volcan">
      <div className="volcan-page" ref={page}>
        <svg className="carte" viewBox={`0 0 340 ${h}`} role="group" aria-label={`Leçons du volcan ${n}`}>
          <defs>
            <linearGradient id="cielv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a1644" /><stop offset=".2" stopColor="#b23a5c" /><stop offset=".36" stopColor="#ff8a66" /><stop offset="1" stopColor="#8d2f5c" />
            </linearGradient>
          </defs>
          <rect width="340" height={h} fill="url(#cielv)" />
          <circle cx="292" cy="190" r="30" fill="#ffd2bf" opacity=".85" />
          <path d={`M0 400 L48 318 L72 318 L120 400 L176 340 L196 340 L258 410 L300 352 L318 352 L340 384 V${h} H0Z`} fill="#8d2f5c" />
          {(fini(n) || !ls.length) && <path className="fumee" d="M140 180 C118 144 168 130 144 96 C190 112 176 146 196 156 C206 168 198 184 190 192Z" fill="#f3c3c8" opacity=".45" />}
          <path d={`M-60 ${h} C10 ${h * 0.62} 92 400 132 198 L206 198 C246 400 330 ${h * 0.62} 400 ${h}Z`} fill="#4a1c50" />
          <path d={`M206 198 C246 400 330 ${h * 0.62} 400 ${h} H230 C236 800 196 400 178 198Z`} fill="#36123e" opacity=".75" />
          <ellipse cx="169" cy="198" rx="37" ry="9" fill="#ffb199" />
          <ellipse cx="169" cy="200" rx="28" ry="6" fill={faites ? '#ff5a3c' : '#7a1f3c'} />
          {fini(n) && <path className="jet-petit" d="M156 198 C150 168 158 150 169 130 C180 150 188 168 182 198Z" fill="#ff5a3c" />}
          {ls.length > 0 && (
            <>
              <path d={chemin(12)} fill="none" stroke="#2a1030" strokeWidth="13" strokeLinecap="round" opacity=".55" />
              {(faites > 0 || suite?.volcan === n) && <path className="lave" d={chemin(Math.min(12, faites + (suite?.volcan === n ? 1 : 0)))} fill="none" stroke="#ff5a3c" strokeWidth="13" strokeLinecap="round" />}
              {faites > 0 && <path className="lave-claire" d={chemin(faites)} fill="none" stroke="#ffc9a8" strokeWidth="4" strokeLinecap="round" />}
              {ls.map((l, i) => {
                const { x, y } = point(i)
                const faite = !!s.lecons[l.id]
                const ici = suite?.id === l.id
                const droite = i % 2 === 0
                const tx = droite ? x + 32 : x - 32
                return (
                  <g key={l.id} ref={ici ? courante : undefined} className={'noeud' + (cible?.id === l.id ? ' choisi' : '')} role="button" tabIndex={0} aria-label={`Leçon ${l.rang}, ${l.titre}${faite ? ', faite' : ''}`} onClick={() => setChoisie(l.id)} onKeyDown={(e) => e.key === 'Enter' && setChoisie(l.id)}>
                    <rect x={droite ? x - 26 : 4} y={y - 30} width={droite ? 340 - x + 22 : x + 22} height="60" fill="transparent" />
                    {ici && <circle className="halo" cx={x} cy={y} r="25" fill="rgba(255,210,191,.45)" />}
                    {cible?.id === l.id && !ici && <circle cx={x} cy={y} r="22" fill="rgba(255,210,191,.25)" />}
                    <circle cx={x} cy={y} r={ici ? 17 : faite ? 16 : 12} fill={ici ? '#fff' : faite ? '#ffd2bf' : '#4a1c50'} stroke={ici || faite ? 'none' : '#ff8a66'} strokeWidth="3" />
                    {faite && <path d={`M${x - 6} ${y} l4 5 l8 -9`} fill="none" stroke="#7a1f3c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
                    {ici && <path d={`M${x - 4} ${y - 7} L${x + 8} ${y} L${x - 4} ${y + 7}Z`} fill="#ff5a3c" />}
                    <Etiquette texte={l.titre} x={tx} y={y} fin={!droite} gras={ici} />
                  </g>
                )
              })}
            </>
          )}
        </svg>
      </div>
      <div className="volcan-tete">
        <Chaine n={n} setN={setN} fini={fini} />
        <p>Volcan {n} sur 14{ls.length > 0 && <> · {faites} leçon{faites > 1 ? 's' : ''} sur 12</>}</p>
        <h1>{v.titre}</h1>
        <p className="volcan-resume">{v.resume}</p>
      </div>
      {cible ? (
        <div className="panneau">
          <div>
            <p>{s.lecons[cible.id] ? 'Leçon déjà faite' : suite?.id === cible.id ? (s.cours?.lecon === cible.id && s.cours.faites > 0 ? 'Leçon en cours' : 'Prochaine leçon') : `Leçon ${cible.rang}`}</p>
            <b>{cible.titre}</b>
          </div>
          {ouverte(s, cible.id) ? <button className="btn principal" onClick={() => ouvrir(cible.id)}>{s.lecons[cible.id] ? 'Refaire' : 'Partir'}</button> : <span className="verrou">Plus tard</span>}
        </div>
      ) : !ls.length ? (
        <div className="panneau"><div><p>Ce volcan dort encore</p><b>Ses leçons arrivent bientôt</b></div></div>
      ) : fini(n) ? (
        <div className="panneau"><div><p>Volcan réveillé</p><b className="hv">{v.citation}</b></div><Icon name="flame" size={28} /></div>
      ) : (
        <div className="panneau"><div><p>Pas encore ouvert</p><b>Finis d’abord le volcan {n - 1}</b></div></div>
      )}
    </div>
  )
}

/** Titre d'une leçon à côté de son point, sur deux lignes s'il est long. */
function Etiquette({ texte, x, y, fin, gras }: { texte: string; x: number; y: number; fin: boolean; gras: boolean }) {
  const mots = texte.split(' ')
  const lignes = ['']
  for (const m of mots) {
    if ((lignes.at(-1) + ' ' + m).trim().length > 17 && lignes.at(-1)) lignes.push(m)
    else lignes[lignes.length - 1] = (lignes.at(-1) + ' ' + m).trim()
  }
  const y0 = y + 5 - (lignes.length - 1) * 9
  return (
    <text x={x} y={y0} textAnchor={fin ? 'end' : 'start'} fontSize="16" fontWeight={gras ? 700 : 500} fill="#fff">
      {lignes.map((l, i) => <tspan key={i} x={x} dy={i ? 18 : 0}>{l}</tspan>)}
    </text>
  )
}
