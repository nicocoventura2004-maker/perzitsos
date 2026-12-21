// Série de jours : écran « Série du jour gagnée » une fois par jour, paliers, semaine en cours.
// La série elle-même est comptée par streak() dans store.ts (au moins une réponse dans la journée).
import { dayKey, getState, setState, streak, type AppState } from './store'

/** Paliers fêtés. Après 365, chaque centaine (400, 500…). */
export const PALIERS = [3, 7, 14, 30, 50, 100, 150, 200, 300, 365]

export function estPalier(n: number): boolean {
  return PALIERS.includes(n) || (n > 365 && n % 100 === 0)
}

/** Le premier palier après n jours. */
export function prochainPalier(n: number): number {
  return PALIERS.find((p) => p > n) ?? (Math.floor(n / 100) + 1) * 100
}

/** Le dernier palier atteint (n compris), 0 s'il n'y en a pas encore. */
export function palierPrecedent(n: number): number {
  if (n >= 400) return Math.floor(n / 100) * 100
  return [...PALIERS].reverse().find((p) => p <= n) ?? 0
}

/** Avancée vers le prochain palier, de 0 à 1. */
export function avancee(n: number): number {
  const avant = palierPrecedent(n)
  return (n - avant) / (prochainPalier(n) - avant)
}

/** La série à fêter maintenant : elle a répondu aujourd'hui et l'écran n'a pas encore été montré. Sinon null. */
export function serieAMontrer(s: AppState, t = Date.now()): number | null {
  if (!s.days[dayKey(t)]?.reviews || s.serieVue === dayKey(t)) return null
  return streak(s)
}

export function marquerSerieVue() {
  const jour = dayKey()
  if (getState().serieVue !== jour) setState((s) => ({ ...s, serieVue: jour }))
}

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const cle = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Les 7 jours de la semaine en cours, du lundi au dimanche (journée qui commence à 4 h, comme dayKey). */
export function semaine(s: AppState, t = Date.now()): { lettre: string; fait: boolean; aujourdhui: boolean; futur: boolean }[] {
  const auj = dayKey(t)
  const [a, m, j] = auj.split('-').map(Number)
  const d = new Date(a, m - 1, j)
  const lundi = new Date(a, m - 1, j - ((d.getDay() + 6) % 7))
  return JOURS.map((lettre, i) => {
    const k = cle(new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + i))
    return { lettre, fait: !!s.days[k]?.reviews, aujourdhui: k === auj, futur: k > auj }
  })
}

/** Phrase du palier atteint. */
export function motPalier(n: number): string {
  const mots: Record<number, string> = {
    3: 'Trois jours de suite : l’habitude commence.',
    7: 'Une semaine entière sans manquer un jour !',
    14: 'Deux semaines de suite, bravo !',
    30: 'Un mois complet de valyrien !',
    50: 'Cinquante jours, quelle régularité !',
    100: 'Cent jours ! Perzītsos est fier de toi.',
    365: 'Un an de valyrien tous les jours !',
  }
  return mots[n] ?? `${n} jours d’affilée, c’est énorme !`
}

// Calendrier des séries (écran ouvert en touchant la flamme)
const jourApres = (k: string, n = 1) => {
  const [a, m, j] = k.split('-').map(Number)
  return cle(new Date(a, m - 1, j + n))
}
const faits = (s: AppState) => Object.keys(s.days).filter((k) => s.days[k].reviews > 0).sort()

/** La plus longue série de jours d'affilée. */
export function record(s: AppState): number {
  let max = 0
  let n = 0
  let avant = ''
  for (const k of faits(s)) {
    n = avant && jourApres(avant) === k ? n + 1 : 1
    max = Math.max(max, n)
    avant = k
  }
  return max
}

/** Le nombre de jours où elle a travaillé. */
export const joursFaits = (s: AppState) => faits(s).length

/** Le premier mois qui a un jour travaillé (année, mois de 0 à 11) ; le mois en cours s'il n'y en a pas. */
export function premierMois(s: AppState, t = Date.now()): [number, number] {
  const k = faits(s)[0] ?? dayKey(t)
  const [a, m] = k.split('-').map(Number)
  return [a, m - 1]
}

export type CaseJour = { jour: number; fait: boolean; aujourdhui: boolean; futur: boolean; lieAvant: boolean; lieApres: boolean }

/** Les cases d'un mois, du lundi au dimanche ; null avant le 1er. Un jour fait est relié à ses voisins faits de la même semaine. */
export function moisCalendrier(s: AppState, annee: number, mois: number, t = Date.now()): (CaseJour | null)[] {
  const auj = dayKey(t)
  const fait = (k: string) => !!s.days[k]?.reviews
  const decalage = (new Date(annee, mois, 1).getDay() + 6) % 7
  const nb = new Date(annee, mois + 1, 0).getDate()
  const cases: (CaseJour | null)[] = Array(decalage).fill(null)
  for (let j = 1; j <= nb; j++) {
    const k = cle(new Date(annee, mois, j))
    const col = (decalage + j - 1) % 7
    const f = fait(k)
    cases.push({ jour: j, fait: f, aujourdhui: k === auj, futur: k > auj, lieAvant: f && col > 0 && j > 1 && fait(jourApres(k, -1)), lieApres: f && col < 6 && j < nb && fait(jourApres(k)) })
  }
  return cases
}
