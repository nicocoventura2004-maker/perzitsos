// Perzītsos, « petite flamme » : le bébé dragon du moodboard validé. Humeurs et danses de fête (animations dans styles.css).
export type Humeur = 'content' | 'triste' | 'dort' | 'feu' | 'surpris'
export type Fete = 'danse' | 'looping' | 'envol' | 'souffle' | 'oeuf'

const AILE = 'M78 128 C44 66 18 70 4 104 C18 100 25 108 27 122 C38 114 47 121 50 136 C59 129 69 135 78 150Z'
const CORNE = 'M70 44 C64 22 52 12 38 10 C39 30 46 48 58 60Z'
const OREILLE = 'M52 80 L31 72 L41 88 L28 98 L54 104Z'
const PATTE = 'M69 143 Q68 155 80 157'
const MIROIR = 'translate(200 0) scale(-1 1)'

// Ongles ronds posés sur la patte : on les voit sur le ventre, les ailes et le fond
const Ongle = ({ x, y, r, l = 4.2 }: { x: number; y: number; r: number; l?: number }) => (
  <ellipse cx={x} cy={y} rx={l} ry="2.5" fill="#fff1d6" transform={`rotate(${r} ${x} ${y})`} />
)
// Petite patte de gauche, avec un contour plus foncé qui la détache du corps
const Patte = () => (
  <>
    <path d={PATTE} fill="none" stroke="#d63f2c" strokeWidth="19" strokeLinecap="round" />
    <circle cx="82" cy="157" r="13" fill="#d63f2c" />
    <path d={PATTE} fill="none" stroke="#ff5a3c" strokeWidth="14" strokeLinecap="round" />
    <circle cx="82" cy="157" r="10.5" fill="#ff5a3c" />
    <Ongle x={89.1} y={161.6} r={33} />
    <Ongle x={84.2} y={165.2} r={75} />
    <Ongle x={78.1} y={164.6} r={117} />
  </>
)
const Ongles = () => (
  <>
    <Ongle x={62} y={211.5} r={90} l={4.6} />
    <Ongle x={73} y={213} r={90} l={4.6} />
    <Ongle x={84} y={211.5} r={90} l={4.6} />
  </>
)

export function Dragon({ humeur = 'content', taille = 160, fete }: { humeur?: Humeur; taille?: number; fete?: Fete }) {
  const dort = humeur === 'dort'
  const feu = humeur === 'feu' || fete === 'souffle'
  return (
    <svg className={`dragon d-${humeur}${fete ? ` fete-${fete}` : ''}`} width={taille} height={(taille * 220) / 200} viewBox="0 0 200 220" aria-hidden="true">
      <g className="d-corps">
        <g className="d-aile-g"><path d={AILE} fill="#a52a4a" /></g>
        <g className="d-aile-d"><path d={AILE} fill="#a52a4a" transform={MIROIR} /></g>
        <g className="d-queue">
          <path d="M128 186 C178 204 196 168 170 150" fill="none" stroke="#ff5a3c" strokeWidth="15" strokeLinecap="round" />
          <path d="M170 128 L188 152 L156 158Z" fill="#a52a4a" />
        </g>
        <ellipse cx="100" cy="162" rx="43" ry="46" fill="#ff5a3c" />
        <ellipse cx="100" cy="170" rx="27" ry="36" fill="#ffd2bf" />
        <path d="M78 156 H122 M75 170 H125 M78 184 H122" stroke="#ff5a3c" strokeWidth="3" opacity=".45" />
        {/* Dans l'œuf, les pieds dépasseraient sous la coquille */}
        {fete !== 'oeuf' && (
          <>
            <ellipse cx="74" cy="205" rx="20" ry="11" fill="#ff5a3c" />
            <ellipse cx="126" cy="205" rx="20" ry="11" fill="#ff5a3c" />
            <Ongles />
            <g transform={MIROIR}><Ongles /></g>
          </>
        )}
        <g className="d-patte-g"><Patte /></g>
        <g className="d-patte-d"><g transform={MIROIR}><Patte /></g></g>
        <g className="d-tete">
          <path d={CORNE} fill="#ffd2bf" />
          <path d={CORNE} fill="#ffd2bf" transform={MIROIR} />
          <path d={OREILLE} fill="#a52a4a" />
          <path d={OREILLE} fill="#a52a4a" transform={MIROIR} />
          <path d="M100 26 C147 26 160 60 154 88 C149 114 127 124 100 124 C73 124 51 114 46 88 C40 60 53 26 100 26Z" fill="#ff5a3c" />
          <path d="M100 8 L112 34 H88Z M100 30 L108 48 H92Z" fill="#a52a4a" />
          <ellipse cx="100" cy="101" rx="35" ry="20" fill="#ffd2bf" />
          <circle cx="89" cy="93" r="3" fill="#2a1030" />
          <circle cx="111" cy="93" r="3" fill="#2a1030" />
          {feu ? (
            <>
              <ellipse cx="100" cy="109" rx="10" ry="8" fill="#2a1030" />
              <g className="d-flamme">
                <path d="M100 112 C80 136 78 158 100 178 C122 158 120 136 100 112Z" fill="#ffb65c" />
                <path d="M100 122 C90 138 90 152 100 164 C110 152 110 138 100 122Z" fill="#fff1d6" />
              </g>
            </>
          ) : humeur === 'triste' ? (
            <path d="M84 113 Q100 100 116 113" fill="none" stroke="#2a1030" strokeWidth="4" strokeLinecap="round" />
          ) : humeur === 'surpris' ? (
            <ellipse cx="100" cy="109" rx="6" ry="7" fill="#2a1030" />
          ) : dort ? (
            <path d="M90 108 Q100 113 110 108" fill="none" stroke="#2a1030" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <>
              <path d="M82 104 Q100 120 118 104" fill="none" stroke="#2a1030" strokeWidth="4" strokeLinecap="round" />
              <path d="M110 109 L115 117 L119 105Z" fill="#fff" />
            </>
          )}
          {dort ? (
            <path d="M62 72 Q74 82 86 72 M114 72 Q126 82 138 72" fill="none" stroke="#2a1030" strokeWidth="4.5" strokeLinecap="round" />
          ) : (
            <g className="d-yeux">
              <circle cx="74" cy="70" r="14" fill="#fff" />
              <circle cx="126" cy="70" r="14" fill="#fff" />
              <circle cx="77" cy="71" r="9" fill="#2a1030" />
              <circle cx="123" cy="71" r="9" fill="#2a1030" />
              <circle cx="80" cy="67" r="3" fill="#fff" />
              <circle cx="126" cy="67" r="3" fill="#fff" />
            </g>
          )}
          {humeur === 'triste' && <path d="M60 52 L82 46 M140 52 L118 46" stroke="#2a1030" strokeWidth="4" strokeLinecap="round" />}
        </g>
        {fete === 'oeuf' && (
          <g className="d-coquille">
            <path d="M52 150 L66 162 L80 150 L94 163 L108 150 L122 163 L136 150 L148 160 C152 196 130 216 100 216 C70 216 48 196 52 150Z" fill="#f6e9ee" stroke="#cfb0cb" strokeWidth="2" />
            <circle cx="80" cy="186" r="6" fill="#ffb199" />
            <circle cx="116" cy="194" r="8" fill="#ffb199" />
            <circle cx="122" cy="174" r="4" fill="#ffb199" />
          </g>
        )}
      </g>
      {dort && (
        <g className="d-zzz" fill="#cfb0cb" fontFamily="Texturina" fontWeight="600">
          <text x="150" y="40" fontSize="20">z</text>
          <text x="164" y="24" fontSize="26">z</text>
        </g>
      )}
    </svg>
  )
}
