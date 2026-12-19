// Décor des fêtes de fin : confettis, notes de musique, étoiles, braises, et chiffres qui défilent.
// Tout est en CSS (fin de styles.css, partie « Fête ») ; rien ne s'affiche si le téléphone réduit les animations.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Fete } from './Dragon'
import { animationsReduites } from '../lib/fete'

const COULEURS = ['#ff5a3c', '#ffb199', '#ffb65c', '#efe1e6', '#a52a4a', '#ffd2bf']

/** Pluie de confettis à l'ouverture de l'écran, une seule fois. */
export function Confettis({ n = 36 }: { n?: number }) {
  const morceaux = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        width: 6 + Math.random() * 5,
        height: 9 + Math.random() * 8,
        background: COULEURS[i % COULEURS.length],
        animationDelay: `${Math.random() * 0.7}s`,
        animationDuration: `${2.2 + Math.random() * 1.4}s`,
        '--dx': `${(Math.random() - 0.5) * 120}px`,
        '--r': `${360 + Math.random() * 720}deg`,
        borderRadius: i % 3 === 0 ? '50%' : '2px',
      })),
    [n],
  )
  return (
    <div className="confettis" aria-hidden="true">
      {morceaux.map((style, i) => (
        <span key={i} style={style as CSSProperties} />
      ))}
    </div>
  )
}

const Note = () => (
  <svg viewBox="0 0 24 30" width="24" height="30">
    <path d="M9 24V5l13-3v18" fill="none" stroke="#ffb199" strokeWidth="2.6" strokeLinejoin="round" />
    <ellipse cx="5.5" cy="24" rx="5" ry="4" fill="#ffb199" />
    <ellipse cx="18.5" cy="20" rx="5" ry="4" fill="#ffb199" />
  </svg>
)

const Etoile = () => (
  <svg viewBox="0 0 30 30" width="26" height="26">
    <path d="M15 1l3.5 10.5L29 15l-10.5 3.5L15 29l-3.5-10.5L1 15l10.5-3.5z" fill="#ffb65c" />
  </svg>
)

const Eclat = () => (
  <svg viewBox="0 0 60 60" width="60" height="60">
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5
      return <line key={i} x1={30 + Math.cos(a) * 8} y1={30 + Math.sin(a) * 8} x2={30 + Math.cos(a) * 26} y2={30 + Math.sin(a) * 26} stroke={i % 2 ? '#ffb65c' : '#fff'} strokeWidth="3.5" strokeLinecap="round" />
    })}
  </svg>
)

const Braise = () => (
  <svg viewBox="0 0 20 26" width="20" height="26">
    <path d="M10 0C4 8 1 13 1 17a9 9 0 0 0 18 0C19 13 16 8 10 0Z" fill="#ff8a66" />
    <path d="M10 11c-3 4-4 6-4 8a4 4 0 0 0 8 0c0-2-1-4-4-8Z" fill="#ffe0b8" />
  </svg>
)

/** Décor autour du dragon, selon la fête. */
export function DecorFete({ fete }: { fete: Fete }) {
  const reduit = useMemo(animationsReduites, [])
  if (reduit) return null
  const quoi = { danse: <Note />, looping: <Etoile />, envol: <Etoile />, souffle: <Braise />, oeuf: <Etoile /> }[fete]
  return (
    <div className={`fete-decor fd-${fete}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`fd fd-${i}`}>{quoi}</span>)}
    </div>
  )
}

/** Chiffre qui défile de 0 à sa valeur (« 85% », « 12 »), après un délai en secondes. */
export function Compte({ valeur, delai }: { valeur: string | number; delai: number }) {
  const texte = String(valeur)
  const m = texte.match(/^(\d+)(.*)$/)
  const [v, setV] = useState<number | null>(() => (m && !animationsReduites() ? 0 : null))
  useEffect(() => {
    if (v === null || !m) return
    const fin = Number(m[1])
    const t0 = performance.now() + delai * 1000
    let raf = 0
    const pas = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 700))
      setV(Math.round(fin * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(pas)
    }
    raf = requestAnimationFrame(pas)
    return () => cancelAnimationFrame(raf)
    // une seule fois, à l'ouverture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <>{v === null || !m ? texte : `${v}${m[2]}`}</>
}

/** Feu d'artifice des paliers. */
export function FeuArtifice() {
  const reduit = useMemo(animationsReduites, [])
  if (reduit) return null
  return (
    <div className="feux" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`feu feu-${i}`}>
          <Eclat />
        </span>
      ))}
    </div>
  )
}

/**
 * Protège les boutons d'un écran qui vient d'apparaître : un toucher commencé sur l'écran d'avant
 * (double toucher, doigt resté posé) ne doit pas le valider tout seul. Un clic compte seulement
 * si le doigt s'est posé sur ce nouvel écran, et pas avant `delai` ms. Le clavier passe toujours.
 */
export function useVraiToucher(delai: number) {
  const depuis = useRef(Date.now())
  const pose = useRef(false)
  return {
    surPose: () => {
      if (Date.now() - depuis.current >= delai) pose.current = true
    },
    accepte: (e: { detail: number }) => e.detail === 0 || pose.current,
  }
}
