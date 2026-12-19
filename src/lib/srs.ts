// Révisions espacées (FSRS, l'algorithme d'Anki). Trois cartes : « e:mot » écrire le mot en valyrien,
// « c:mot » le comprendre, « g:leçon » appliquer la règle (une phrase, ou un exercice de forme).
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import { LECONS, LECON_PAR_ID, MOTS, MOT_PAR_ID, RANG, type Lecon } from '../data/lecons'
import { formesLecon, type Forme } from './formes'
import { bumpDay, dayKey, endOfStudyDay, getState, jourDe, setState, type AppState, type SCard } from './store'

export { Rating }
export type { Grade }

// Sans étapes de quelques minutes : une carte revient au plus tôt le lendemain ; une erreur est reposée dans la séance
const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: true, maximum_interval: 365, enable_short_term: false })
const JOUR = 86400_000

const toCard = (c: SCard) => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined }) as Card

function fromCard(c: Card): SCard {
  return {
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review ? c.last_review.getTime() : undefined,
  }
}

export function formatIntervalle(ms: number): string {
  const j = Math.max(1, Math.round(ms / JOUR))
  if (j === 1) return 'demain'
  if (j < 31) return `dans ${j} jours`
  const m = Math.round(j / 30)
  return m < 12 ? `dans ${m} mois` : 'dans un an'
}

/** Enregistre une réponse en révision et renvoie la carte mise à jour. */
export function reviser(cle: string, note: Grade, t = Date.now()): SCard {
  const c = getState().cards[cle]
  const now = new Date(t)
  const next = fromCard(scheduler.next(c ? toCard(c) : createEmptyCard(now), now, note).card)
  setState((s) => ({ ...s, cards: { ...s.cards, [cle]: next } }))
  bumpDay({ reviews: 1, correct: note >= Rating.Good ? 1 : 0, revues: 1 })
  return next
}

/** Les mots d'une leçon finie passent en révision : écrire et règle dès demain, comprendre après-demain. */
export function apprendre(l: Lecon, rates: string[], connu: boolean, t = Date.now()) {
  const now = new Date(t)
  const s = getState()
  const cards = { ...s.cards }
  const appris = { ...s.appris }
  let nouveaux = 0
  const creer = (cle: string, jours: number, rate: boolean) => {
    if (cards[cle]) return
    const c = fromCard(scheduler.next(createEmptyCard(now), now, connu ? Rating.Easy : rate ? Rating.Again : Rating.Good).card)
    cards[cle] = connu ? c : { ...c, due: Math.min(c.due, t + jours * JOUR) }
  }
  for (const m of l.mots) {
    creer(`e:${m}`, 1, rates.includes(m))
    creer(`c:${m}`, 2, false)
    if (!appris[m]) {
      appris[m] = dayKey(t)
      nouveaux++
    }
  }
  creer(`g:${l.id}`, 1, rates.includes('regle'))
  setState((x) => ({ ...x, cards, appris }))
  if (nouveaux) bumpDay({ newWords: nouveaux })
}

/** La carte existe-t-elle encore dans le contenu ? Une carte sans contenu est gardée, mais pas proposée. */
function valable(cle: string): boolean {
  const id = cle.slice(2)
  return cle[0] === 'g' ? !!LECON_PAR_ID[id] : !!MOT_PAR_ID[id]
}

/** Cartes à revoir aujourd'hui, les plus en retard d'abord. Un mot n'est demandé qu'une fois par jour. */
export function aRevoir(s: AppState, t = Date.now()): string[] {
  const reste = Math.max(0, s.settings.limite - jourDe(s, dayKey(t)).revues)
  const fin = endOfStudyDay(t)
  const auj = dayKey(t)
  const pris = new Set<string>()
  for (const [k, c] of Object.entries(s.cards)) if (k[0] !== 'g' && c.last_review && dayKey(c.last_review) === auj) pris.add(k.slice(2))
  const out: string[] = []
  for (const [k, c] of Object.entries(s.cards).sort((a, b) => a[1].due - b[1].due)) {
    if (c.due > fin || !valable(k)) continue
    if (k[0] !== 'g') {
      if (pris.has(k.slice(2))) continue
      pris.add(k.slice(2))
    }
    out.push(k)
    if (out.length >= reste) break
  }
  return out.slice(0, reste)
}

/** Prochaine carte à venir, pour dire quand revenir. */
export function prochaine(s: AppState): number | null {
  const d = Object.entries(s.cards).filter(([k]) => valable(k)).map(([, c]) => c.due)
  return d.length ? Math.min(...d) : null
}

export type Question =
  | { cle: string; type: 'ecrire'; mot: string }
  | { cle: string; type: 'comprendre'; mot: string; oreille: boolean; choix: string[] }
  | { cle: string; type: 'phrase'; lecon: string; i: number }
  | { cle: string; type: 'forme'; lecon: string; forme: Forme }

export function melanger<T>(l: T[], hasard = Math.random): T[] {
  const a = [...l]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Sens pour un choix : le bon et trois autres, de préférence du même type de mot et déjà vus. */
export function choixSens(mot: string, hasard = Math.random): string[] {
  const m = MOT_PAR_ID[mot]
  const r = RANG[m.lecon]
  const autres = melanger(MOTS.filter((x) => x.id !== mot && x.fr !== m.fr), hasard)
  const note = (x: (typeof MOTS)[number]) => (x.fiche.type === m.fiche.type ? 0 : 4) + (RANG[x.lecon] <= r + 2 ? 0 : 2)
  const faux = autres.sort((a, b) => note(a) - note(b)).slice(0, 3).map((x) => x.fr)
  return melanger([m.fr, ...faux], hasard)
}

/** Transforme une carte en question. Comprendre : lire d'abord, écouter la fois d'après. Une règle alterne phrase et exercice de forme. */
export function question(cle: string, s: AppState, hasard = Math.random): Question {
  const id = cle.slice(2)
  if (cle[0] === 'e') return { cle, type: 'ecrire', mot: id }
  if (cle[0] === 'c') return { cle, type: 'comprendre', mot: id, oreille: !s.settings.silent && (s.cards[cle]?.reps ?? 0) % 2 === 0, choix: choixSens(id, hasard) }
  const l = LECON_PAR_ID[id]
  const formes = formesLecon(id).filter((f) => !f.famille)
  if (formes.length && (s.cards[cle]?.reps ?? 0) % 2 === 0) return { cle, type: 'forme', lecon: id, forme: formes[Math.floor(hasard() * formes.length)] }
  return { cle, type: 'phrase', lecon: id, i: Math.floor(hasard() * l.phrases.length) }
}

/** Entraînement libre : des cartes au hasard parmi ce qui est appris, les plus fragiles plus souvent. */
export function entrainement(s: AppState, n = 15, hasard = Math.random): string[] {
  const cles = Object.keys(s.cards).filter(valable)
  const pris = new Set<string>()
  return cles
    .map((k) => ({ k, p: hasard() * (1 + Math.min(60, s.cards[k].stability) / 10) }))
    .sort((a, b) => a.p - b.p)
    .filter(({ k }) => !pris.has(k.slice(2)) && pris.add(k.slice(2)))
    .slice(0, n)
    .map(({ k }) => k)
}

/** Force d'un mot, pour le Lexique et les Progrès. */
export type Force = 'nouveau' | 'fragile' | 'solide' | 'ancre'
export const NOM_FORCE: Record<Force, string> = { nouveau: 'Pas encore vu', fragile: 'Fragile', solide: 'Solide', ancre: 'Ancré' }
export function force(s: AppState, mot: string): Force {
  if (!s.appris[mot]) return 'nouveau'
  const j = Math.min(s.cards[`e:${mot}`]?.stability ?? 0, s.cards[`c:${mot}`]?.stability ?? 0)
  return j >= 30 ? 'ancre' : j >= 7 ? 'solide' : 'fragile'
}

/** La prochaine leçon du parcours : la première pas encore faite. */
export const prochaineLecon = (s: AppState) => LECONS.find((l) => !s.lecons[l.id]) ?? null
export const ouverte = (s: AppState, id: string) => !!s.lecons[id] || prochaineLecon(s)?.id === id
