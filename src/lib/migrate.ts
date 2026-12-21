// Lecture d'une sauvegarde : ce qui manque prend sa valeur par défaut, ce qui est abîmé est laissé de côté.
// Tout changement de format passe par ici, avec un test.
import { CHOIX_DEFAUT, DUREES, LETTRES, QUOI, type AppState, type ChoixRevision, type Cours, type DayStat, type LeconFaite, type SCard } from './store'

const objet = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const nombre = (x: unknown, d = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : d)

function tous<T>(x: unknown, lire: (v: Record<string, unknown>) => T | null): Record<string, T> {
  const out: Record<string, T> = {}
  for (const [k, v] of Object.entries(objet(x))) {
    const r = lire(objet(v))
    if (r) out[k] = r
  }
  return out
}

const carte = (c: Record<string, unknown>): SCard | null =>
  typeof c.due === 'number' && typeof c.stability === 'number'
    ? {
        due: c.due,
        stability: c.stability,
        difficulty: nombre(c.difficulty, 5),
        scheduled_days: nombre(c.scheduled_days),
        learning_steps: nombre(c.learning_steps),
        reps: nombre(c.reps),
        lapses: nombre(c.lapses),
        state: nombre(c.state),
        last_review: typeof c.last_review === 'number' ? c.last_review : undefined,
      }
    : null

const jour = (d: Record<string, unknown>): DayStat => ({ reviews: nombre(d.reviews), correct: nombre(d.correct), ms: nombre(d.ms), newWords: nombre(d.newWords), revues: nombre(d.revues) })
const lecon = (l: Record<string, unknown>): LeconFaite => ({ at: nombre(l.at), good: nombre(l.good), total: nombre(l.total) })

function cours(x: unknown): Cours | null {
  const c = objet(x)
  if (typeof c.lecon !== 'string' || !Array.isArray(c.etapes)) return null
  return {
    lecon: c.lecon,
    etapes: c.etapes.filter((e): e is string => typeof e === 'string'),
    faites: nombre(c.faites),
    good: nombre(c.good),
    asked: nombre(c.asked),
    rates: Array.isArray(c.rates) ? c.rates.filter((e): e is string => typeof e === 'string') : [],
    ms: nombre(c.ms),
    test: c.test === true,
  }
}

/** Choix des révisions : absent avant le 20 décembre 2026. Au moins un type d'exercice reste coché. */
function choixRevision(x: unknown): ChoixRevision {
  const c = objet(x)
  const q = objet(c.quoi)
  const quoi = Object.fromEntries(QUOI.map((k) => [k, typeof q[k] === 'boolean' ? q[k] : true])) as ChoixRevision['quoi']
  const l = objet(c.lettres)
  const lettres = Object.fromEntries(LETTRES.map((k) => [k, typeof l[k] === 'boolean' ? l[k] : true])) as ChoixRevision['lettres']
  return {
    minutes: DUREES.includes(c.minutes as number) ? (c.minutes as number) : CHOIX_DEFAUT.minutes,
    quoi: QUOI.some((k) => quoi[k]) ? quoi : { ...CHOIX_DEFAUT.quoi },
    ou: typeof c.ou === 'string' && /^(tout|volcan:\d+|lecon:[\w-]+)$/.test(c.ou) ? c.ou : 'tout',
    lettres: LETTRES.some((k) => lettres[k]) ? lettres : { ...CHOIX_DEFAUT.lettres },
  }
}

/**
 * Une carte par mot depuis le 21 décembre 2026 : « e:mot » (écrire) et « c:mot » (comprendre) deviennent « m:mot ».
 * On garde la plus faible des deux (mémoire la plus courte, révision la plus proche), pour ne rien surestimer.
 */
export function fusionner(cards: Record<string, SCard>): Record<string, SCard> {
  const out: Record<string, SCard> = {}
  const anciennes: Record<string, SCard[]> = {}
  for (const [k, c] of Object.entries(cards)) {
    if (k.startsWith('e:') || k.startsWith('c:')) (anciennes[k.slice(2)] ??= []).push(c)
    else out[k] = c
  }
  for (const [mot, l] of Object.entries(anciennes)) {
    if (out[`m:${mot}`]) continue
    const faible = l.reduce((a, b) => (b.stability < a.stability ? b : a))
    out[`m:${mot}`] = {
      ...faible,
      due: Math.min(...l.map((c) => c.due)),
      reps: Math.max(...l.map((c) => c.reps)),
      lapses: Math.max(...l.map((c) => c.lapses)),
      last_review: l.some((c) => c.last_review !== undefined) ? Math.max(...l.map((c) => c.last_review ?? 0)) : undefined,
    }
  }
  return out
}

export function migrate(brut: unknown, base: AppState): AppState {
  const s = objet(brut)
  if (s.version !== 1) throw new Error('Ce n’est pas une sauvegarde de Perzītsos.')
  const r = objet(s.settings)
  const appris: Record<string, string> = {}
  for (const [k, v] of Object.entries(objet(s.appris))) if (typeof v === 'string') appris[k] = v
  return {
    version: 1,
    cards: fusionner(tous(s.cards, carte)),
    appris,
    days: tous(s.days, jour),
    settings: {
      rate: nombre(r.rate, base.settings.rate),
      autoAudio: typeof r.autoAudio === 'boolean' ? r.autoAudio : base.settings.autoAudio,
      silent: typeof r.silent === 'boolean' ? r.silent : base.settings.silent,
      limite: nombre(r.limite, base.settings.limite),
      revision: choixRevision(r.revision),
    },
    lecons: tous(s.lecons, lecon),
    cours: cours(s.cours),
    serieVue: typeof s.serieVue === 'string' ? s.serieVue : '',
  }
}
