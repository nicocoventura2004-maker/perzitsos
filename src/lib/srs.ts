// Révisions espacées (FSRS, l'algorithme d'Anki). Deux sortes de cartes : « m:mot », un mot (à écrire en valyrien,
// à comprendre lu ou entendu, à traduire en français : les exercices tournent), et « g:leçon », la règle de la leçon
// (une phrase à traduire dans un sens ou dans l'autre, ou un exercice de forme). Le choix des révisions filtre ces exercices.
// La note de chaque carte, c'est sa mémoire FSRS (stabilité, en jours) ; la lettre de F à A en est le résumé (`lettre`).
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import { LECONS, LECON_PAR_ID, MOTS, MOT_PAR_ID, RANG, type Lecon } from '../data/lecons'
import { formesLecon, type Forme } from './formes'
import { bumpDay, endOfStudyDay, dayKey, getState, jourDe, LETTRES, setState, type AppState, type ChoixRevision, type Lettre, type Quoi, type SCard } from './store'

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

// ——— Lettres, de F à A ———
export { LETTRES, type Lettre }
/** Stabilité (jours où la mémoire tient à 90 %) à partir de laquelle on a chaque lettre. */
export const SEUILS = [0, 2, 5, 12, 30, 90]
const rangDe = (stabilite: number) => SEUILS.reduce((r, x, i) => (stabilite >= x ? i : r), 0)
export const lettreCarte = (c: SCard) => LETTRES[rangDe(c.stability)]
export const lettre = (s: AppState, cle: string): Lettre | null => (s.cards[cle] ? lettreCarte(s.cards[cle]) : null)
export const AIDE_LETTRE: Record<Lettre, string> = {
  F: 'à revoir demain',
  E: 'tient 2 à 5 jours',
  D: 'tient 5 à 12 jours',
  C: 'tient 12 à 30 jours',
  B: 'tient 1 à 3 mois',
  A: 'tient plus de 3 mois',
}

/**
 * Résultat d'une réponse. bien : juste ; aide : juste avec l'indice ; petite : accent oublié ou une lettre de travers ;
 * grosse : autre mot, rien, mauvais choix.
 */
export type Resultat = 'bien' | 'aide' | 'petite' | 'grosse'
const NOTE: Record<Resultat, Grade> = { bien: Rating.Good, aide: Rating.Hard, petite: Rating.Hard, grosse: Rating.Again }
/** Lettres perdues au moins : une petite erreur fait toujours baisser d'un cran, une grosse de deux. */
const BAISSE: Partial<Record<Resultat, number>> = { petite: 1, grosse: 2 }

/**
 * Enregistre une réponse : FSRS calcule la nouvelle mémoire, comme Anki (petite erreur = « Difficile », grosse = « À revoir »).
 * Une erreur fait en plus baisser la lettre : la mémoire est ramenée sous le seuil, et le mot revient plus tôt.
 * `limite` : compte pour la limite du jour (pas l'entraînement).
 */
export function reviser(cle: string, r: Resultat, t = Date.now(), limite = true): { avant: Lettre | null; apres: Lettre } {
  const c = getState().cards[cle]
  const now = new Date(t)
  let next = fromCard(scheduler.next(c ? toCard(c) : createEmptyCard(now), now, NOTE[r]).card)
  const baisse = BAISSE[r]
  if (c && baisse) {
    const max = Math.max(0, rangDe(c.stability) - baisse)
    if (rangDe(next.stability) > max) {
      const stability = Math.min(next.stability, (SEUILS[max + 1] ?? Infinity) * 0.98)
      const jours = Math.max(1, Math.round(stability))
      next = { ...next, stability, scheduled_days: jours, due: Math.min(next.due, t + jours * JOUR) }
    }
  }
  setState((s) => ({ ...s, cards: { ...s.cards, [cle]: next } }))
  bumpDay({ reviews: 1, correct: r === 'bien' || r === 'aide' ? 1 : 0, revues: limite ? 1 : 0 })
  return { avant: c ? lettreCarte(c) : null, apres: lettreCarte(next) }
}

/** Les mots et la règle d'une leçon finie passent en révision dès demain. */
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
    creer(`m:${m}`, 1, rates.includes(m))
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

export const NOM_QUOI: Record<Quoi, { nom: string; aide: string }> = {
  ecrire: { nom: 'Écrire en valyrien', aide: 'Le sens est donné, tu tapes le mot' },
  lire: { nom: 'Comprendre un mot lu', aide: 'Choisir son sens parmi quatre' },
  ecouter: { nom: 'Comprendre un mot entendu', aide: 'Écouter, puis choisir son sens' },
  francais: { nom: 'Traduire en français', aide: 'Un mot ou une phrase en valyrien, tu tapes le français' },
  grammaire: { nom: 'Grammaire', aide: 'Phrases à écrire en valyrien, formes à trouver' },
}

type Sorte = 'ecrire' | 'lire' | 'ecouter' | 'francais' | 'forme' | 'phrase' | 'inverse'
/** Tour des exercices d'un mot : écrire 2 fois sur 5, comprendre (lu, traduit) 2 fois, écouter 1 fois. */
const TOUR_MOT: ('ecrire' | 'lire' | 'ecouter' | 'francais')[] = ['ecrire', 'lire', 'ecouter', 'ecrire', 'francais']

/** Les exercices possibles pour une carte, dans l'ordre où ils tournent, selon le choix. */
function sortes(cle: string, s: AppState, choix?: Pick<ChoixRevision, 'quoi'>): Sorte[] {
  const q = (x: Quoi) => !choix || choix.quoi[x]
  const out: (Sorte | false)[] =
    cle[0] === 'm'
      ? TOUR_MOT.map((x) => q(x) && !(x === 'ecouter' && s.settings.silent) && x)
      : [q('grammaire') && formesLecon(cle.slice(2)).some((f) => !f.famille) && 'forme', q('grammaire') && 'phrase', q('francais') && 'inverse']
  return out.filter((x): x is Sorte => !!x)
}

/** La leçon d'une carte. */
const leconDe = (cle: string) => (cle[0] === 'g' ? cle.slice(2) : MOT_PAR_ID[cle.slice(2)]?.lecon)

type Filtre = Pick<ChoixRevision, 'quoi' | 'ou'> & Partial<Pick<ChoixRevision, 'lettres'>>

/** La carte entre-t-elle dans le choix (types d'exercices, endroit, lettres) ? */
export function dansChoix(cle: string, s: AppState, choix?: Filtre): boolean {
  if (!valable(cle) || (cle[0] !== 'm' && cle[0] !== 'g')) return false
  if (!choix) return true
  const l = leconDe(cle)
  const ou = choix.ou === 'tout' || choix.ou === `lecon:${l}` || choix.ou === `volcan:${LECON_PAR_ID[l]?.volcan}`
  const x = lettre(s, cle)
  return ou && (!choix.lettres || !x || choix.lettres[x]) && sortes(cle, s, choix).length > 0
}

/** Cartes à revoir aujourd'hui, les plus en retard d'abord. */
export function aRevoir(s: AppState, t = Date.now(), choix?: Filtre): string[] {
  const reste = Math.max(0, s.settings.limite - jourDe(s, dayKey(t)).revues)
  const fin = endOfStudyDay(t)
  return Object.entries(s.cards)
    .filter(([k, c]) => c.due <= fin && dansChoix(k, s, choix))
    .sort((a, b) => a[1].due - b[1].due)
    .slice(0, reste)
    .map(([k]) => k)
}

/** Prochaine carte à venir, pour dire quand revenir. */
export function prochaine(s: AppState): number | null {
  const d = Object.entries(s.cards).filter(([k]) => dansChoix(k, s)).map(([, c]) => c.due)
  return d.length ? Math.min(...d) : null
}

export type Question =
  | { cle: string; type: 'ecrire'; mot: string }
  | { cle: string; type: 'comprendre'; mot: string; oreille: boolean; choix: string[] }
  | { cle: string; type: 'phrase'; lecon: string; i: number }
  | { cle: string; type: 'forme'; lecon: string; forme: Forme }
  | { cle: string; type: 'francais'; mot: string }
  | { cle: string; type: 'inverse'; lecon: string; i: number }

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

/**
 * Transforme une carte en question. Les exercices permis tournent d'une révision à l'autre :
 * comprendre un mot, c'est l'écouter, le lire, puis le traduire en français ; une règle, c'est une forme, une phrase à écrire, une phrase à traduire.
 */
export function question(cle: string, s: AppState, hasard = Math.random, choix?: Pick<ChoixRevision, 'quoi'>): Question {
  const id = cle.slice(2)
  const permis = sortes(cle, s, choix)
  const liste = permis.length ? permis : sortes(cle, s)
  const sorte = liste[(s.cards[cle]?.reps ?? 0) % liste.length] ?? 'lire'
  if (sorte === 'ecrire') return { cle, type: 'ecrire', mot: id }
  if (sorte === 'ecouter' || sorte === 'lire') return { cle, type: 'comprendre', mot: id, oreille: sorte === 'ecouter', choix: choixSens(id, hasard) }
  if (sorte === 'francais') return { cle, type: 'francais', mot: id }
  const l = LECON_PAR_ID[id]
  const formes = formesLecon(id).filter((f) => !f.famille)
  if (sorte === 'forme') return { cle, type: 'forme', lecon: id, forme: formes[Math.floor(hasard() * formes.length)] }
  return { cle, type: sorte === 'inverse' ? 'inverse' : 'phrase', lecon: id, i: Math.floor(hasard() * l.phrases.length) }
}

/**
 * Entraînement : des cartes du choix, même pas encore dues, les plus faibles plus souvent. Les réponses comptent
 * pour la note, comme en révision. `n` : nombre de cartes (Infinity : toutes).
 */
export function entrainement(s: AppState, n = 15, hasard = Math.random, choix?: Filtre): string[] {
  return Object.keys(s.cards)
    .filter((k) => dansChoix(k, s, choix))
    .map((k) => ({ k, p: hasard() * (1 + Math.min(60, s.cards[k].stability) / 10) }))
    .sort((a, b) => a.p - b.p)
    .slice(0, n)
    .map(({ k }) => k)
}

/** Lettre d'un mot, pour le Lexique et les Progrès (null : pas encore appris). */
export const lettreMot = (s: AppState, mot: string) => (s.appris[mot] ? lettre(s, `m:${mot}`) ?? 'F' : null)

/** La prochaine leçon du parcours : la première pas encore faite. */
export const prochaineLecon = (s: AppState) => LECONS.find((l) => !s.lecons[l.id]) ?? null
export const ouverte = (s: AppState, id: string) => !!s.lecons[id] || prochaineLecon(s)?.id === id
