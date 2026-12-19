// Lecture des sons enregistrés (public/audio), gardés sur le téléphone pour le hors ligne.
// Pas de voix de secours : aucune voix de téléphone ne sait dire le valyrien.
import { aUnSon, CACHE_AUDIO, fichierAudio, textesAudio } from './audio'
import { logError } from './feedback'
import { getState } from './store'

const urlAudio = (texte: string) => `${import.meta.env.BASE_URL}audio/${fichierAudio(texte)}`

// Un seul lecteur pour toute l'app : sur iPhone, une fois débloqué par un toucher, il peut jouer seul ensuite.
let lecteur: HTMLAudioElement | null = null
let urlEnCours: string | null = null
// Chaque lecture prend un numéro : une lecture plus récente, ou stopSpeaking, interrompt les précédentes.
let jeton = 0

function getLecteur() {
  if (!lecteur && typeof Audio !== 'undefined') lecteur = new Audio()
  return lecteur
}

// Son vide de 50 ms, joué au premier toucher pour débloquer le lecteur (exigence de Safari sur iPhone).
function silence(): string {
  const n = 400
  const v = new DataView(new ArrayBuffer(44 + n))
  const ecrire = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  ecrire(0, 'RIFF'); v.setUint32(4, 36 + n, true); ecrire(8, 'WAVEfmt '); v.setUint32(16, 16, true)
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true)
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); ecrire(36, 'data'); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128)
  return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))
}

if (typeof window !== 'undefined') {
  const debloquer = () => {
    const l = getLecteur()
    if (!l || l.src) return
    l.src = silence()
    l.play().catch(() => {})
  }
  window.addEventListener('pointerdown', debloquer, { once: true, capture: true })
}

let finEnCours: ((ok: boolean) => void) | null = null

/** Le son d'un texte, depuis le cache s'il y est, sinon depuis le réseau (et il est gardé). */
async function sonDe(texte: string): Promise<Blob | null> {
  const url = urlAudio(texte)
  try {
    const cache = 'caches' in window ? await caches.open(CACHE_AUDIO) : null
    const garde = await cache?.match(url)
    if (garde) return await garde.blob()
    const r = await fetch(url)
    // Un fichier absent donne une erreur 404, ou la page de l'app en mode dev.
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('audio')) {
      logError(`son absent : ${texte}`)
      return null
    }
    await cache?.put(url, r.clone())
    return await r.blob()
  } catch {
    return null
  }
}

async function jouer(texte: string, n: number, rate: number): Promise<boolean> {
  const l = getLecteur()
  if (!l || !aUnSon(texte)) return false
  const son = await sonDe(texte)
  if (!son) return false
  if (n !== jeton) return true
  if (urlEnCours) URL.revokeObjectURL(urlEnCours)
  urlEnCours = URL.createObjectURL(son)
  return new Promise((resolve) => {
    const fin = (ok: boolean) => {
      if (finEnCours !== fin) return
      finEnCours = null
      l.onended = l.onerror = null
      resolve(ok)
    }
    finEnCours = fin
    l.onended = () => fin(true)
    l.onerror = () => fin(false)
    l.src = urlEnCours!
    // Safari remet la vitesse à zéro à chaque changement de source : la régler après.
    l.defaultPlaybackRate = l.playbackRate = rate
    l.play().catch(() => fin(false))
  })
}

/** Lit un texte. Interrompt la lecture précédente. Renvoie false si aucun son n'a pu être lu. */
export function speak(texte: string, vitesse = getState().settings.rate): Promise<boolean> {
  stopSpeaking()
  return jouer(texte, jeton, vitesse)
}

/** Lit plusieurs textes à la suite (la scène d'une leçon) ; `surLigne` suit la réplique en cours. */
export async function speakAll(textes: string[], surLigne?: (i: number) => void) {
  for (const [i, t] of textes.entries()) {
    const n = jeton + 1
    surLigne?.(i)
    await speak(t)
    if (n !== jeton) return
    await new Promise((r) => setTimeout(r, 250))
    if (n !== jeton) return
  }
  surLigne?.(-1)
}

export function stopSpeaking() {
  jeton++
  finEnCours?.(true)
  lecteur?.pause()
}

/** Petit bruitage (fête de fin, série). Jamais en mode silencieux. */
export function jouerBruitage(url: string) {
  const l = getLecteur()
  if (!l || getState().settings.silent) return
  stopSpeaking()
  l.onended = l.onerror = null
  l.src = url
  l.defaultPlaybackRate = l.playbackRate = 1
  l.play().catch(() => {})
}

/** Son joué sans être demandé : jamais en mode silencieux. */
export function autoSpeak(texte: string) {
  const { autoAudio, silent } = getState().settings
  if (autoAudio && !silent) void speak(texte)
}

/** Télécharge en arrière-plan les sons pas encore gardés, pour qu'ils marchent hors ligne. */
export async function startAudioPrefetch(delai = 4000) {
  if (typeof window === 'undefined' || !('caches' in window)) return
  await new Promise((r) => setTimeout(r, delai))
  try {
    const cache = await caches.open(CACHE_AUDIO)
    const voulus = new Set(textesAudio().map((t) => new URL(urlAudio(t), location.href).href))
    const gardes = new Set((await cache.keys()).map((r) => r.url))
    for (const u of gardes) if (!voulus.has(u)) await cache.delete(u)
    const aFaire = [...voulus].filter((u) => !gardes.has(u))
    const suivant = async (): Promise<void> => {
      const u = aFaire.shift()
      if (!u || !navigator.onLine) return
      try {
        const r = await fetch(u)
        if (r.ok && (r.headers.get('content-type') ?? '').includes('audio')) await cache.put(u, r)
      } catch {
        /* réessayé au prochain lancement */
      }
      return suivant()
    }
    await Promise.all([suivant(), suivant(), suivant()])
  } catch {
    /* pas de cache : les sons viendront du réseau */
  }
}
