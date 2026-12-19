// Feedbacks : contexte automatique, journal des actions, file locale et rapport.
// L'envoi réseau est isolé dans feedbackSend.ts, pour pouvoir changer de service facilement.
import { useSyncExternalStore } from 'react'
import { getState } from './store'

export type FeedbackType = 'bug' | 'valyrien' | 'pratique' | 'idee'

export const FEEDBACK_TYPES: { id: FeedbackType; label: string; emoji: string; hint: string }[] = [
  { id: 'bug', label: 'Bug', emoji: '🐞', hint: 'Quelque chose ne marche pas' },
  { id: 'valyrien', label: 'Valyrien faux', emoji: '🐉', hint: 'Mot, forme, phrase ou prononciation' },
  { id: 'pratique', label: 'Pas pratique', emoji: '🤏', hint: 'Difficile à utiliser' },
  { id: 'idee', label: 'Idée', emoji: '💡', hint: 'Une envie, une suggestion' },
]

/** Où l'on est dans l'app : page, mot, exercice, et l'état de l'exercice. */
export type Where = {
  page: string
  word?: string
  exercise?: string
  state?: Record<string, unknown>
}

export type FeedbackContext = {
  where: Where
  actions: string[]
  errors: string[]
  tech: Record<string, string | number | boolean>
  settings: unknown
  progress: { motsVus: number; cartes: number }
}

export type FeedbackItem = {
  id: string
  createdAt: string
  type: FeedbackType
  text: string
  context: FeedbackContext
  sent: boolean
}

type Saved = { version: 1; items: FeedbackItem[]; reportedAt: number }

const KEY = 'perzitsos:feedback'
const MAX_ITEMS = 300
const MAX_ACTIONS = 20
const MAX_ERRORS = 10
export const MAX_TEXT = 2000
/** Nombre de feedbacks à partir duquel l'app propose d'envoyer le rapport. */
export const REPORT_THRESHOLD = 10

declare const __APP_VERSION__: string
export const VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev'

// ——— Contexte courant ———

let where: Where = { page: 'Aujourd’hui' }
const actions: string[] = []
const errors: string[] = []

const clock = () => new Date().toTimeString().slice(0, 8)

/** Change de page : remet à zéro le mot et l'exercice. */
export function setPage(page: string, extra: Omit<Where, 'page'> = {}) {
  if (page !== where.page) logAction(`page « ${page} »`)
  where = { page, ...extra }
}

/** Précise l'endroit actuel (mot, exercice, état), sans changer de page. */
export function setWhere(patch: Partial<Where>) {
  where = { ...where, ...patch }
}

/** Ajoute à l'état de l'exercice en cours (réponse donnée, carte retournée, etc.). */
export function noteState(patch: Record<string, unknown>) {
  where = { ...where, state: { ...where.state, ...patch } }
}

export function getWhere(): Where {
  return where
}

export function logAction(a: string) {
  actions.push(`${clock()} ${a}`)
  if (actions.length > MAX_ACTIONS) actions.splice(0, actions.length - MAX_ACTIONS)
}

export function logError(e: string) {
  errors.push(`${clock()} ${e.slice(0, 500)}`)
  if (errors.length > MAX_ERRORS) errors.splice(0, errors.length - MAX_ERRORS)
}

function iosVersion(ua: string): string {
  const m = ua.match(/OS (\d+)[._](\d+)(?:[._](\d+))? like Mac OS X/)
  return m ? m.slice(1).filter(Boolean).join('.') : 'non iOS'
}

function techInfo(): FeedbackContext['tech'] {
  if (typeof window === 'undefined') return { version: VERSION }
  const ua = navigator.userAgent
  return {
    version: VERSION,
    ios: iosVersion(ua),
    ecran: `${window.innerWidth}x${window.innerHeight} @${window.devicePixelRatio}x`,
    enLigne: navigator.onLine,
    installee: !!(window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone),
    navigateur: ua,
  }
}

export function snapshot(): FeedbackContext {
  const s = getState()
  return {
    where: structuredCloneSafe(where),
    actions: [...actions],
    errors: [...errors],
    tech: techInfo(),
    settings: s.settings,
    progress: { motsVus: Object.keys(s.appris).length, cartes: Object.keys(s.cards).length },
  }
}

function structuredCloneSafe<T>(v: T): T {
  try {
    return JSON.parse(JSON.stringify(v))
  } catch {
    return v
  }
}

// ——— Écoute automatique : touches et erreurs ———

let started = false

/** À appeler une fois au démarrage : note les touches et les erreurs. */
export function startFeedbackCapture() {
  if (started || typeof window === 'undefined') return
  started = true
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest?.('button, a, label, [role=button]')
      if (!el || el.closest('[data-feedback-panel]')) return
      const label = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)
      logAction(`touche « ${label || el.tagName.toLowerCase()} »`)
    },
    true,
  )
  window.addEventListener('error', (e) => logError(`${e.message} (${e.filename?.split('/').pop()}:${e.lineno})`))
  window.addEventListener('unhandledrejection', (e) => logError(`promesse rejetée : ${String((e.reason as Error)?.message ?? e.reason)}`))
}

// ——— File locale (sur le téléphone, avant et après envoi) ———

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      if (d && Array.isArray(d.items)) return { version: 1, items: d.items, reportedAt: Number(d.reportedAt) || 0 }
    }
  } catch {
    /* illisible : on repart de zéro, la progression n'est pas concernée */
  }
  return { version: 1, items: [], reportedAt: 0 }
}

let saved: Saved = load()
const listeners = new Set<() => void>()

function commit(next: Saved) {
  saved = next
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    /* stockage plein : gardé en mémoire */
  }
  listeners.forEach((l) => l())
}

export function getFeedback(): Saved {
  return saved
}

export function useFeedback(): Saved {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => saved,
  )
}

function newId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }
}

export function addFeedback(type: FeedbackType, text: string, context: FeedbackContext = snapshot()): FeedbackItem {
  const item: FeedbackItem = {
    id: newId(),
    createdAt: new Date().toISOString(),
    type,
    text: text.trim().slice(0, MAX_TEXT),
    context,
    sent: false,
  }
  let items = [...saved.items, item]
  // Trop de feedbacks gardés : on oublie d'abord les plus anciens déjà envoyés
  while (items.length > MAX_ITEMS) {
    const i = items.findIndex((x) => x.sent)
    items.splice(i >= 0 ? i : 0, 1)
  }
  commit({ ...saved, items })
  return item
}

export function markSent(ids: string[]) {
  const set = new Set(ids)
  commit({ ...saved, items: saved.items.map((x) => (set.has(x.id) ? { ...x, sent: true } : x)) })
}

export function unsent(): FeedbackItem[] {
  return saved.items.filter((x) => !x.sent)
}

/** Feedbacks arrivés depuis le dernier rapport. */
export function sinceReport(s: Saved = saved): FeedbackItem[] {
  return s.items.filter((x) => Date.parse(x.createdAt) > s.reportedAt)
}

export function markReported(t = Date.now()) {
  commit({ ...saved, reportedAt: t })
}

// ——— Panneau ouvert ou fermé (la session se met en pause) ———

let open = false
const openListeners = new Set<() => void>()

export function setFeedbackOpen(v: boolean) {
  open = v
  openListeners.forEach((l) => l())
}

export function useFeedbackOpen(): boolean {
  return useSyncExternalStore(
    (cb) => {
      openListeners.add(cb)
      return () => openListeners.delete(cb)
    },
    () => open,
  )
}

// ——— Rapport texte, à donner tel quel à Claude ———

const TYPE_LABEL: Record<FeedbackType, string> = Object.fromEntries(FEEDBACK_TYPES.map((t) => [t.id, t.label])) as Record<FeedbackType, string>

export function buildReport(items: FeedbackItem[]): string {
  if (!items.length) return 'Rapport Perzītsos : aucun feedback.'
  const groups = new Map<string, FeedbackItem[]>()
  for (const it of items) {
    const w = it.context.where
    const key = `${w.page}${w.word ? ` · mot ${w.word}` : ''}`
    groups.set(key, [...(groups.get(key) ?? []), it])
  }
  const lines = [`Rapport Perzītsos : ${items.length} feedback${items.length > 1 ? 's' : ''}, regroupés par page et par mot.`, '']
  for (const [key, list] of [...groups].sort((a, b) => a[0].localeCompare(b[0]))) {
    lines.push(`## ${key} (${list.length})`)
    for (const it of list) {
      const c = it.context
      lines.push(`- [${TYPE_LABEL[it.type] ?? it.type}] ${it.createdAt.slice(0, 16).replace('T', ' ')} · id ${it.id}`)
      lines.push(`  Message : ${it.text || '(aucun texte)'}`)
      if (c.where.exercise) lines.push(`  Exercice : ${c.where.exercise}`)
      if (c.where.state) lines.push(`  État : ${JSON.stringify(c.where.state)}`)
      if (c.actions.length) lines.push(`  Dernières actions : ${c.actions.slice(-8).join(' | ')}`)
      if (c.errors.length) lines.push(`  Erreurs : ${c.errors.join(' | ')}`)
      lines.push(`  Technique : ${JSON.stringify({ ...c.tech, navigateur: undefined })}`)
    }
    lines.push('')
  }
  return lines.join('\n').trim()
}
