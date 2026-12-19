// L'éruption d'un volcan terminé : il tremble, explose, puis la lave coule. Animations dans styles.css, partie « Éruption ».
// Les roches, la fumée et la lave qui coule servent aussi à la page Volcans, où un volcan terminé reste en éruption calme.
import type { CSSProperties } from 'react'

// [écart en largeur, hauteur du vol, retombée, rayon, durée, retard]
const GROSSES = [
  [-150, -190, 260, 8, 2.3, 0], [140, -230, 280, 9, 2.6, 0.03], [-92, -250, 330, 6, 2.8, 0.06], [78, -270, 340, 7, 2.9, 0], [-190, -120, 200, 6, 2, 0.08],
  [196, -140, 220, 7, 2.1, 0.05], [-44, -200, 90, 5, 2.4, 0.5], [38, -215, 100, 5, 2.5, 0.8], [-120, -150, 250, 5, 2.2, 1.1], [112, -170, 260, 5, 2.3, 1.4],
]
const PETITES = [[-46, -62, 60, 4, 1.5, 0], [40, -74, 66, 4.5, 1.7, 0.4], [-22, -86, 20, 3, 1.6, 0.8], [58, -50, 74, 3.5, 1.4, 1.1], [-64, -44, 80, 3.5, 1.5, 1.3], [16, -92, 14, 3, 1.8, 0.2]]

/** Roches en feu jetées par le cratère, en boucle. */
export function Roches({ x, y, fortes = false }: { x: number; y: number; fortes?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {(fortes ? GROSSES : PETITES).map(([dx, h, b, r, d, t], i) => (
        <g key={i} className="roche" style={{ '--dx': `${dx}px`, '--h': `${h}px`, '--b': `${b}px`, '--d': `${d}s`, '--r': `${t}s` } as CSSProperties}>
          <g className="roche-y">
            <circle r={r} fill={i % 3 ? '#ff5a3c' : '#7a1f3c'} />
            <circle r={r * 0.5} fill="#ffc46b" />
          </g>
        </g>
      ))}
    </g>
  )
}

/** Fumée qui monte du cratère et s'élargit, en boucle. */
export function Panache({ x, y, r = 20 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#f3c3c8">
      {[-0.5, 0.4, -0.1, 0.6, -0.7].map((k, i) => (
        <circle key={i} className="bouffee" r={r} style={{ '--dx': `${k * r * 2.4}px`, '--h': `${-r * 7}px`, '--r': `${i * 0.9}s` } as CSSProperties} />
      ))}
    </g>
  )
}

/** Une rivière de lave : un bord sombre, le rouge, et des reflets clairs qui descendent. */
export function Lave({ d, l, classe = '' }: { d: string; l: number; classe?: string }) {
  const trait = { d, fill: 'none', strokeLinecap: 'round' as const, pathLength: 1000 }
  return (
    <g className={`riviere ${classe}`}>
      <path {...trait} className="rive" stroke="#7a1f3c" strokeWidth={l * 1.45} />
      <path {...trait} className="rive" stroke="#ff5a3c" strokeWidth={l} />
      <path d={d} className="courant" fill="none" stroke="#ffb65c" strokeWidth={l * 0.42} strokeLinecap="round" />
      <path d={d} className="courant vif" fill="none" stroke="#fff1d6" strokeWidth={l * 0.16} strokeLinecap="round" />
    </g>
  )
}

export function Eruption() {
  return (
    <div className="eruption" aria-hidden="true">
      <svg className="volcan" viewBox="0 0 340 736" preserveAspectRatio="xMidYMin slice">
        <defs>
          <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a1644" /><stop offset=".45" stopColor="#b23a5c" /><stop offset=".7" stopColor="#ff8a66" />
          </linearGradient>
          <radialGradient id="lueur" cx="169" cy="200" r="260" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffc46b" /><stop offset=".35" stopColor="#ff5a3c" stopOpacity=".75" /><stop offset="1" stopColor="#ff5a3c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="-40" y="-40" width="420" height="820" fill="url(#ciel)" />
        <circle cx="286" cy="186" r="34" fill="#ffd2bf" opacity=".85" />
        <path d="M-40 340 L0 330 L48 262 L72 262 L120 330 L176 284 L196 284 L258 344 L300 298 L318 298 L380 336 V780 H-40Z" fill="#8d2f5c" />
        <rect className="lueur" x="-40" y="-60" width="420" height="560" fill="url(#lueur)" />
        <g className="apres"><Panache x={169} y={196} r={30} /></g>
        <g className="jet">
          <path d="M146 216 C142 150 108 120 122 46 C144 96 156 60 169 6 C180 66 194 96 216 48 C226 122 196 150 192 216Z" fill="#ff5a3c" />
          <path d="M156 216 C154 160 138 130 148 84 C160 118 165 96 170 64 C177 100 184 120 194 88 C199 138 184 164 182 216Z" fill="#ffb65c" />
          <path d="M163 216 C162 180 156 160 162 132 C167 150 169 140 171 120 C175 142 178 150 182 138 C184 166 176 184 176 216Z" fill="#fff1d6" />
        </g>
        <Roches x={169} y={206} fortes />
        <path d="M-50 660 C40 520 90 380 132 214 L206 214 C244 380 300 500 390 620 V790 H-50Z" fill="#4a1c50" />
        <path d="M206 214 C244 380 300 500 390 620 V790 H210 C226 560 196 380 178 214Z" fill="#36123e" />
        <ellipse cx="169" cy="214" rx="37" ry="9" fill="#ffb199" />
        <ellipse cx="169" cy="216" rx="28" ry="6" fill="#7a1f3c" />
        <ellipse className="braises" cx="169" cy="216" rx="28" ry="6" fill="#ffb65c" />
        <Lave d="M150 218 C140 268 116 300 104 352 C94 400 60 440 44 500 C30 560 10 600 -20 660" l={10} classe="r2" />
        <Lave d="M190 218 C202 262 214 290 222 340 C232 400 268 430 280 486 C292 540 330 570 360 620" l={9} classe="r3" />
        <Lave d="M169 217 C172 250 190 262 184 292 C176 330 138 332 134 368 C130 404 208 410 214 448 C220 480 150 492 140 528 C130 560 150 620 140 740" l={17} />
        <circle className="onde" cx="169" cy="206" r="40" fill="none" stroke="#fff1d6" strokeWidth="7" />
      </svg>
      <i className="eclair" />
    </div>
  )
}
