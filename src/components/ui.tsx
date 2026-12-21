// Petites pièces communes : texte valyrien, bouton d'écoute, familles, barre du haut d'un exercice.
import { useState, type ReactNode } from 'react'
import { NOM_GENRE, type Genre } from '../data/lecons'
import { aUnSon } from '../lib/audio'
import { baseDe, etiquettes, normaliser } from '../lib/juger'
import { speak } from '../lib/speech'
import type { Lettre } from '../lib/store'
import { Icon } from './icons'

/** Texte avec ses parties en couleur : « vala ābr{e} ». */
export function Riche({ t, hv = false }: { t: string; hv?: boolean }) {
  return (
    <span className={hv ? 'hv' : undefined} lang={hv ? 'art-x-valyrian' : undefined}>
      {t.split(/(\{[^}]*\})/).map((m, i) => (m.startsWith('{') ? <b key={i} className="fin">{m.slice(1, -1)}</b> : m))}
    </span>
  )
}

export function Ecouter({ texte, grand = false, lent = false }: { texte: string; grand?: boolean; lent?: boolean }) {
  if (!aUnSon(texte)) return null
  return (
    <button type="button" className={grand ? 'ecouter grand' : 'ecouter'} aria-label={lent ? 'Écouter lentement' : 'Écouter'} onClick={(e) => { e.stopPropagation(); void speak(texte, lent ? 0.7 : undefined) }}>
      <Icon name="speaker" size={grand ? 34 : 20} />
      {lent && <span className="lent">lent</span>}
    </button>
  )
}

const DESSIN: Record<Genre, ReactNode> = {
  lune: <path d="M16 3a9 9 0 1 0 5 13A8 8 0 0 1 16 3z" />,
  soleil: <><circle cx="12" cy="12" r="5" /><path d="M12 1l2 4h-4zM12 23l2-4h-4zM1 12l4-2v4zM23 12l-4-2v4z" /></>,
  terre: <path d="M1 21L9 6l4 7 3-4 7 12z" />,
  mer: <path d="M1 10c4-5 7-5 11 0s7 5 11 0v5c-4 5-7 5-11 0s-7-5-11 0z" />,
}

/** Note d'une carte, de F à A. Sans lettre : pas encore appris. */
export function Note({ lettre, grand = false }: { lettre: Lettre | null; grand?: boolean }) {
  return lettre ? <span className={`note-lettre n-${lettre}${grand ? ' grand' : ''}`} aria-label={`Note ${lettre}`}>{lettre}</span> : <span className="note-lettre non-vu" aria-label="Pas encore appris" />
}

export function IconeGenre({ genre, taille = 22 }: { genre: Genre; taille?: number }) {
  return (
    <svg className={`genre g-${genre}`} width={taille} height={taille} viewBox="0 0 24 24" role="img" aria-label={`genre ${NOM_GENRE[genre]}`}>
      {DESSIN[genre]}
    </svg>
  )
}

/** Phrase dont chaque mot se touche, pour revoir son sens. */
export function PhraseTouche({ hv, className = '' }: { hv: string; className?: string }) {
  const [i, setI] = useState<number | null>(null)
  const mots = hv.split(' ')
  const m = i === null ? undefined : baseDe(mots[i])
  const forme = i === null ? '' : normaliser(mots[i])
  const role = m ? etiquettes(m.fiche, forme).slice(0, 2).join(', ou ') : ''
  return (
    <span className={`phrase-touche ${className}`}>
      <span className="hv" lang="art-x-valyrian">
        {mots.map((w, k) => (
          <span key={k}>
            {k > 0 && ' '}
            <span role="button" className={k === i ? 'mot-t on' : 'mot-t'} onClick={(e) => { e.stopPropagation(); setI(k === i ? null : k) }}>{w}</span>
          </span>
        ))}
      </span>
      {m && (
        <span className="bulle">
          <b className="hv">{m.id}</b> {m.fr}
          {role && normaliser(m.id) !== forme && <i> · {role}</i>}
        </span>
      )}
    </span>
  )
}

export function Barre({ part, onFermer, droite }: { part: number; onFermer: () => void; droite?: ReactNode }) {
  return (
    <header className="barre">
      <button className="rond" onClick={onFermer} aria-label="Fermer"><Icon name="close" size={22} /></button>
      <div className="jauge" role="progressbar" aria-valuenow={Math.round(part * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${part * 100}%` }} /></div>
      {droite}
    </header>
  )
}
