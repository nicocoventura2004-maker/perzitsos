// Décor d'un volcan (moodboard validé) : ciel, montagnes, cône, cratère ; éveillé, il crache lave et braises.
export function VolcanDessin({ eveille = false }: { eveille?: boolean }) {
  return (
    <svg className={eveille ? 'volcan eveille' : 'volcan'} viewBox="0 0 340 736" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1644" /><stop offset=".45" stopColor="#b23a5c" /><stop offset=".7" stopColor="#ff8a66" />
        </linearGradient>
      </defs>
      <rect width="340" height="736" fill="url(#ciel)" />
      <circle cx="286" cy="186" r="34" fill="#ffd2bf" opacity=".85" />
      <path d="M0 330 L48 262 L72 262 L120 330 L176 284 L196 284 L258 344 L300 298 L318 298 L340 322 V736 H0Z" fill="#8d2f5c" />
      <path className="fumee" d="M140 190 C118 150 168 134 144 96 C190 112 176 150 196 160 C206 172 198 190 190 200Z" fill="#f3c3c8" opacity=".45" />
      {eveille && (
        <g className="jet">
          <path d="M150 216 C146 150 120 120 132 60 C150 100 160 70 169 30 C178 72 190 98 208 62 C216 122 192 150 190 216Z" fill="#ff5a3c" />
          <path d="M158 216 C156 168 144 140 152 104 C162 128 166 110 170 86 C176 112 182 126 190 106 C194 142 182 168 182 216Z" fill="#ffb65c" />
          {[[96, 120], [120, 60], [222, 70], [248, 128], [70, 170], [270, 176], [160, 10], [200, 20]].map(([x, y], i) => (
            <circle key={i} className={`braise b${i % 4}`} cx={x} cy={y} r={3 + (i % 3)} fill="#ffc9a8" />
          ))}
        </g>
      )}
      <path d="M-30 620 C40 520 90 380 132 214 L206 214 C244 380 300 500 380 600 V736 H-30Z" fill="#4a1c50" />
      <path d="M206 214 C244 380 300 500 380 600 V736 H210 C226 560 196 380 178 214Z" fill="#36123e" />
      <ellipse cx="169" cy="214" rx="37" ry="9" fill="#ffb199" />
      <ellipse cx="169" cy="216" rx="28" ry="6" fill="#ff5a3c" />
      {eveille && <path className="coulee" d="M169 216 C172 250 190 262 184 292 C176 330 118 332 112 368 C106 404 214 410 222 448 C228 480 130 492 112 528 C100 560 110 620 96 740" fill="none" stroke="#ff5a3c" strokeWidth="15" strokeLinecap="round" />}
    </svg>
  )
}
