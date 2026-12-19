// Fête de fin de station ou de révision : animation du dragon tirée au sort, et petits sons calculés par
// sons.ts (aucun fichier : ça marche hors ligne). Les sons passent par le lecteur de speech.ts, coupé en mode silencieux.
import type { Fete } from '../components/Dragon'
import { calculerSon, enWav, type Son } from './sons'
import { jouerBruitage } from './speech'

export const FETES: Fete[] = ['danse', 'looping', 'envol', 'souffle', 'oeuf']

let derniere: Fete | null = null

/** Une fête au hasard, jamais deux fois la même de suite. */
export function choisirFete(hasard = Math.random): Fete {
  const choix = FETES.filter((f) => f !== derniere)
  derniere = choix[Math.floor(hasard() * choix.length)] ?? choix[0]
  return derniere
}

/** Animations calmées (réglage « Réduire les animations » du téléphone). */
export function animationsReduites(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

const urls: Partial<Record<Son, string>> = {}
const attente: Partial<Record<Son, number>> = {}
let calcul: Worker | null | undefined

/** Le calcul se fait dans un « worker », à côté de l'écran. Sans worker : calcul direct. */
function demander(quoi: Son) {
  if (urls[quoi] || attente[quoi]) return
  attente[quoi] = Date.now()
  if (calcul === undefined) {
    try {
      calcul = new Worker(new URL('./sons.worker.ts', import.meta.url), { type: 'module' })
      calcul.onmessage = (e: MessageEvent<{ quoi: Son; wav: ArrayBuffer }>) => recu(e.data.quoi, e.data.wav)
      // worker impossible (vieil iPhone) : on calcule directement ce qui était demandé
      calcul.onerror = () => {
        calcul = null
        for (const q of Object.keys(attente) as Son[]) recu(q, enWav(calculerSon(q)))
      }
    } catch {
      calcul = null
    }
  }
  if (calcul) calcul.postMessage(quoi)
  else recu(quoi, enWav(calculerSon(quoi)))
}

let aJouer: { quoi: Son; quand: number } | null = null

function recu(quoi: Son, wav: ArrayBuffer) {
  urls[quoi] = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
  delete attente[quoi]
  // son demandé pendant le calcul : on le joue s'il n'est pas trop tard
  if (aJouer?.quoi === quoi && Date.now() - aJouer.quand < 1500) jouerBruitage(urls[quoi]!)
  if (aJouer?.quoi === quoi) aJouer = null
}

function possible() {
  return typeof URL !== 'undefined' && typeof Blob !== 'undefined'
}

/** Prépare les sons peu après le début d'une station ou d'une révision. */
export function preparerSons(): () => void {
  if (!possible()) return () => {}
  const minuteur = setTimeout(() => (['fin', 'serie', 'palier', 'eruption'] as const).forEach(demander), 2500)
  return () => clearTimeout(minuteur)
}

export function sonFete(quoi: Son) {
  if (!possible()) return
  if (urls[quoi]) return jouerBruitage(urls[quoi]!)
  aJouer = { quoi, quand: Date.now() }
  demander(quoi)
}
