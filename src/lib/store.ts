// État persistant de l'app (localStorage) et petit store réactif.
import { useSyncExternalStore } from 'react'
import { migrate } from './migrate'

/** Carte FSRS sérialisée (dates en millisecondes). */
export type SCard = {
  due: number
  stability: number
  difficulty: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: number
  last_review?: number
}

export type DayStat = {
  /** réponses données, leçons et révisions */
  reviews: number
  correct: number
  ms: number
  newWords: number
  /** cartes revues en révision ce jour-là, pour la limite */
  revues: number
}

/** Types d'exercices des révisions. */
export type Quoi = 'ecrire' | 'lire' | 'ecouter' | 'francais' | 'grammaire'
export const QUOI: Quoi[] = ['ecrire', 'lire', 'ecouter', 'francais', 'grammaire']
/** Note d'une carte, de F (fragile) à A (ancrée) : résumé de sa mémoire FSRS (voir srs.ts). */
export type Lettre = 'F' | 'E' | 'D' | 'C' | 'B' | 'A'
export const LETTRES: Lettre[] = ['F', 'E', 'D', 'C', 'B', 'A']
/**
 * Dernier choix fait avant de réviser. `ou` : « tout », « volcan:1 » ou « lecon:identifiant ». `minutes` : 0 pour tout.
 * `lettres` : notes à réviser (ajouté le 21 décembre 2026).
 */
export type ChoixRevision = { minutes: number; quoi: Record<Quoi, boolean>; ou: string; lettres: Record<Lettre, boolean> }
export const TOUTES_LETTRES: Record<Lettre, boolean> = { F: true, E: true, D: true, C: true, B: true, A: true }
export const CHOIX_DEFAUT: ChoixRevision = { minutes: 0, quoi: { ecrire: true, lire: true, ecouter: true, francais: true, grammaire: true }, ou: 'tout', lettres: TOUTES_LETTRES }
export const DUREES = [5, 10, 15, 0]

export type Settings = {
  rate: number
  autoAudio: boolean
  /** mode silencieux : aucun son automatique, aucun exercice d'écoute */
  silent: boolean
  /** cartes revues par jour au maximum */
  limite: number
  revision: ChoixRevision
}

export type LeconFaite = { at: number; good: number; total: number }

/** Leçon en cours, enregistrée à chaque étape pour reprendre au même endroit. */
export type Cours = { lecon: string; etapes: string[]; faites: number; good: number; asked: number; rates: string[]; ms: number; test: boolean }

export type AppState = {
  version: 1
  /** cartes de révision : « m:mot » un mot, « g:leçon » une règle (avant le 21 décembre 2026 : « e:mot » écrire et « c:mot » comprendre, fusionnées par migrate.ts) */
  cards: Record<string, SCard>
  /** mot -> jour (AAAA-MM-JJ) où il a été appris */
  appris: Record<string, string>
  days: Record<string, DayStat>
  settings: Settings
  lecons: Record<string, LeconFaite>
  cours: Cours | null
  /** dernier jour où l'écran « Série du jour » a été montré */
  serieVue: string
}

const KEY = 'perzitsos:v1'
/** Copie d'une sauvegarde illisible, pour pouvoir la récupérer à la main. */
const BROKEN_KEY = 'perzitsos:illisible'

export const DEFAULT_SETTINGS: Settings = { rate: 1, autoAudio: true, silent: false, limite: 60, revision: CHOIX_DEFAUT }

export function fresh(): AppState {
  return { version: 1, cards: {}, appris: {}, days: {}, settings: { ...DEFAULT_SETTINGS }, lecons: {}, cours: null, serieVue: '' }
}

function load(): AppState {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    return raw ? migrate(JSON.parse(raw), fresh()) : fresh()
  } catch {
    try {
      if (raw) localStorage.setItem(BROKEN_KEY, raw)
    } catch {
      /* stockage bloqué */
    }
    return fresh()
  }
}

let state: AppState = load()
const listeners = new Set<() => void>()

export const getState = () => state

export function setState(update: (s: AppState) => AppState) {
  state = update(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* stockage plein ou bloqué : on garde l'état en mémoire */
  }
  listeners.forEach((l) => l())
}

export function useAppState(): AppState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

export function reglage(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
}

export const exportState = () => JSON.stringify(state)

/** Remplace la progression par une copie. Lance une erreur si le texte n'en est pas une. */
export function importState(json: string) {
  const next = migrate(JSON.parse(json), fresh())
  setState(() => next)
}

export function resetState() {
  setState(() => fresh())
}

/** Demande au navigateur de ne pas effacer les données (utile sur iPhone). */
export function requestPersistence() {
  try {
    navigator.storage?.persist?.()
  } catch {
    /* ignoré */
  }
}

// Dates

/** Journée d'étude : elle bascule à 4 h du matin. */
export function dayKey(t = Date.now()): string {
  const d = new Date(t - 4 * 3600_000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function endOfStudyDay(t = Date.now()): number {
  const d = new Date(t - 4 * 3600_000)
  d.setHours(0, 0, 0, 0)
  return d.getTime() + 28 * 3600_000
}

const VIDE: DayStat = { reviews: 0, correct: 0, ms: 0, newWords: 0, revues: 0 }
export const jourDe = (s: AppState, k = dayKey()): DayStat => s.days[k] ?? VIDE

export function bumpDay(patch: Partial<DayStat>) {
  const k = dayKey()
  setState((s) => {
    const j = { ...jourDe(s, k) }
    for (const c of Object.keys(patch) as (keyof DayStat)[]) j[c] += patch[c] ?? 0
    return { ...s, days: { ...s.days, [k]: j } }
  })
}

/** Nombre de jours de suite avec au moins une réponse (aujourd'hui ou hier compris). */
export function streak(s: AppState): number {
  let n = 0
  let t = Date.now()
  if (!s.days[dayKey(t)]?.reviews) t -= 86400_000
  while (s.days[dayKey(t)]?.reviews) {
    n++
    t -= 86400_000
  }
  return n
}
