// Envoi des feedbacks vers le script Google (Apps Script). Seul fichier qui parle à ce script :
// pour passer à un autre service (Supabase par exemple), il suffit de réécrire ce fichier.
import { FEEDBACK_URL } from '../config'
import { buildReport, getFeedback, logError, markReported, markSent, sinceReport, unsent, type FeedbackItem } from './feedback'

const BATCH = 20

export function canSend(): boolean {
  return !!FEEDBACK_URL
}

export async function post(body: unknown): Promise<{ ok: boolean; error?: string }> {
  // Corps en texte brut : le navigateur n'envoie pas de requête préalable, ce que Google n'accepte pas.
  const r = await fetch(FEEDBACK_URL, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
  return (await r.json()) as { ok: boolean; error?: string }
}

let flushing: Promise<number> | null = null

/** Envoie les feedbacks pas encore partis. Renvoie le nombre envoyé. Ne lance jamais d'erreur. */
export function flushFeedback(): Promise<number> {
  if (!canSend() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return Promise.resolve(0)
  flushing ??= (async () => {
    let n = 0
    try {
      let batch: FeedbackItem[]
      while ((batch = unsent().slice(0, BATCH)).length) {
        const r = await post({ action: 'add', items: batch })
        if (!r.ok) throw new Error(r.error ?? 'refusé')
        markSent(batch.map((x) => x.id))
        n += batch.length
      }
    } catch (e) {
      logError(`envoi du feedback : ${(e as Error).message}`)
    }
    return n
  })().finally(() => {
    // Ici et pas dans la fonction : sans rien à envoyer, elle finit avant même que `flushing` soit rempli
    flushing = null
  })
  return flushing
}

export type ReportResult = 'email' | 'partage' | 'copie' | 'annule'

/**
 * Envoie le rapport : par e-mail via le script si possible,
 * sinon par le menu Partager de l'iPhone, sinon copié dans le presse-papiers.
 */
export async function sendReport(): Promise<ReportResult> {
  if (canSend()) {
    try {
      await flushFeedback()
      if (!unsent().length) {
        const r = await post({ action: 'report' })
        if (r.ok) {
          markReported()
          return 'email'
        }
        logError(`rapport : ${r.error ?? 'refusé'}`)
      }
    } catch (e) {
      logError(`rapport : ${(e as Error).message}`)
    }
  }
  const items = sinceReport()
  const text = buildReport(items.length ? items : getFeedback().items)
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Rapport Perzītsos', text })
      markReported()
      return 'partage'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'annule'
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    markReported()
    return 'copie'
  } catch {
    return 'annule'
  }
}

/** Envoie en attente au démarrage et au retour du réseau. */
export function startFeedbackSync() {
  if (typeof window === 'undefined') return
  window.addEventListener('online', () => void flushFeedback())
  void flushFeedback()
}
