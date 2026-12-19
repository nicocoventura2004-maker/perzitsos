// Mises à jour de l'app : cherchées au lancement, au retour dans l'app et au retour du réseau,
// puis appliquées toutes seules, mais jamais au milieu d'une session ou d'un feedback.
import { registerSW } from 'virtual:pwa-register'
import { CACHE_AUDIO, fichierAudio, textesAudio } from './audio'

const MIN_GAP = 30_000

let busy = false
let ready = false
let lastCheck = 0
let registration: ServiceWorkerRegistration | undefined
/** Erreur d'enregistrement du module hors ligne, affichée dans les Réglages */
let erreurModule: string | null = null

function applyIfFree() {
  if (!ready || busy) return
  ready = false
  window.location.reload()
}

/** À appeler quand une session ou le panneau feedback s'ouvre (true) ou se ferme (false). */
export function setUpdateBusy(v: boolean) {
  busy = v
  applyIfFree()
}

function check() {
  if (!registration || document.visibilityState !== 'visible' || Date.now() - lastCheck < MIN_GAP) return
  lastCheck = Date.now()
  // Hors ligne, la recherche échoue : on réessaiera au prochain retour
  registration.update().catch(() => {
    lastCheck = 0
  })
}

export function startUpdates() {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, r) {
      // Le navigateur vient déjà de chercher une mise à jour en s'enregistrant
      registration = r
      lastCheck = Date.now()
    },
    onRegisterError(e: unknown) {
      erreurModule = String(e)
    },
    onNeedReload() {
      ready = true
      applyIfFree()
    },
  })
  // iOS garde l'app en mémoire : la rouvrir ne recharge pas la page
  document.addEventListener('visibilitychange', check)
  window.addEventListener('pageshow', check)
  window.addEventListener('online', check)
}

export type EtatHorsLigne = {
  /** module hors ligne (service worker) : actif, en cours d'installation, absent */
  module: 'actif' | 'installation' | 'absent' | 'impossible'
  /** la page affichée passe par le module : sans lui, le mode avion ne peut pas l'ouvrir */
  controle: boolean
  fichiers: number
  sons: number
  sonsTotal: number
  /** place utilisée par l'app, en Mo */
  mo: number | null
  persistant: boolean | null
  erreur: string | null
}

/** Ce qui est prêt pour le mode avion, pour les Réglages. */
export async function etatHorsLigne(): Promise<EtatHorsLigne> {
  const e: EtatHorsLigne = { module: 'impossible', controle: false, fichiers: 0, sons: 0, sonsTotal: 0, mo: null, persistant: null, erreur: erreurModule }
  try {
    if ('serviceWorker' in navigator) {
      const r = await navigator.serviceWorker.getRegistration()
      e.module = r?.active ? 'actif' : r?.installing || r?.waiting ? 'installation' : 'absent'
      e.controle = !!navigator.serviceWorker.controller
    }
    if ('caches' in window) {
      for (const nom of await caches.keys()) {
        const n = (await (await caches.open(nom)).keys()).length
        if (nom.startsWith('workbox-precache')) e.fichiers += n
        if (nom === CACHE_AUDIO) e.sons = n
      }
    }
    e.sonsTotal = new Set(textesAudio().map(fichierAudio)).size
    const est = await navigator.storage?.estimate?.()
    if (est?.usage != null) e.mo = Math.round(est.usage / 1e6)
    e.persistant = (await navigator.storage?.persisted?.()) ?? null
  } catch (x) {
    e.erreur = e.erreur ?? String(x)
  }
  return e
}
