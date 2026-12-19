// Sauvegarde en ligne de la progression, dans le script Google des feedbacks (onglet « Sauvegardes »).
// Chaque téléphone a un code de 8 lettres ; la progression part après chaque leçon ou révision,
// au démarrage et quand l'app passe en arrière-plan, seulement si elle a changé.
// Récupérer remplace la progression du téléphone, après confirmation, et en garde une copie locale.
// Une progression qui a perdu des leçons (remise à zéro, stockage abîmé) prend un nouveau code : la copie d'avant reste en ligne.
import { useSyncExternalStore } from 'react'
import { FEEDBACK_URL } from '../config'
import { logAction, logError } from './feedback'
import { post } from './feedbackSend'
import { exportState, getState, importState } from './store'

const CLE = 'perzitsos:enligne'
/** Copie de la progression remplacée par une récupération, pour pouvoir revenir en arrière à la main. */
const CLE_AVANT = 'perzitsos:avant-recuperation'
/** Sans I, O, 0 ni 1, qu'on confond en recopiant. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const FORMAT_CODE = /^[A-HJ-NP-Z2-9]{8}$/

export type EnLigne = {
  code: string
  /** date de la dernière sauvegarde réussie (ISO), vide sinon */
  date: string
  /** empreinte de la progression sauvegardée : on ne renvoie pas la même */
  signature: string
  /** leçons faites dans la dernière sauvegarde */
  lecons: number
  /** code d'une copie plus complète, gardée en ligne ; vide sinon */
  ancien: string
  /** dernière erreur, vide si la dernière tentative a réussi */
  erreur: string
  /** envoi en cours */
  envoi: boolean
}

function nouveauCode(): string {
  const n = new Uint8Array(8)
  crypto.getRandomValues(n)
  return Array.from(n, (x) => ALPHABET[x % 32]).join('')
}

function lireInfo(): EnLigne {
  let lu: Partial<EnLigne> = {}
  try {
    lu = JSON.parse(localStorage.getItem(CLE) ?? '{}') as Partial<EnLigne>
  } catch {
    /* illisible : on repart avec un nouveau code */
  }
  const code = typeof lu.code === 'string' && FORMAT_CODE.test(lu.code) ? lu.code : nouveauCode()
  return { code, date: lu.date ?? '', signature: lu.signature ?? '', lecons: lu.lecons ?? 0, ancien: lu.ancien ?? '', erreur: lu.erreur ?? '', envoi: false }
}

let info: EnLigne | null = null
const abonnes = new Set<() => void>()

function getInfo(): EnLigne {
  if (!info) {
    info = lireInfo()
    ecrire({})
  }
  return info
}

function ecrire(patch: Partial<EnLigne>) {
  info = { ...getInfo(), ...patch }
  try {
    const { envoi: _, ...garde } = info
    localStorage.setItem(CLE, JSON.stringify(garde))
  } catch {
    /* stockage plein : l'info reste en mémoire */
  }
  abonnes.forEach((f) => f())
}

export function useEnLigne(): EnLigne {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f)
      return () => abonnes.delete(f)
    },
    getInfo,
  )
}

export function peutSauvegarder(): boolean {
  return !!FEEDBACK_URL
}

/** Code affiché par groupes de 4 : « ABCD 2345 ». */
export function codeLisible(code: string): string {
  return code.slice(0, 4) + ' ' + code.slice(4)
}

/** Code tapé par la personne : majuscules, sans espace ni tiret (I, O, 0 et 1 sont refusés ensuite). */
export function normaliserCode(tape: string): string {
  return tape.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/** Empreinte rapide (FNV-1a) pour savoir si la progression a changé. */
export function empreinte(t: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36) + ':' + t.length
}

// Données envoyées : « z » + gzip en base64 quand le navigateur sait compresser (dix fois plus petit), sinon « j » + JSON
async function flux(octets: Uint8Array, transfo: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const sortie = new Blob([octets as BlobPart]).stream().pipeThrough(transfo)
  return new Uint8Array(await new Response(sortie).arrayBuffer())
}

function versBase64(o: Uint8Array): string {
  let s = ''
  for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode(...o.subarray(i, i + 0x8000))
  return btoa(s)
}

export async function emballer(json: string): Promise<string> {
  if (typeof CompressionStream === 'undefined') return 'j' + json
  try {
    return 'z' + versBase64(await flux(new TextEncoder().encode(json), new CompressionStream('gzip')))
  } catch {
    return 'j' + json
  }
}

export async function deballer(donnees: string): Promise<string> {
  if (donnees[0] === 'j') return donnees.slice(1)
  if (donnees[0] !== 'z') throw new Error('format inconnu')
  const bin = atob(donnees.slice(1))
  const o = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i)
  return new TextDecoder().decode(await flux(o, new DecompressionStream('gzip')))
}

function message(erreur: string | undefined): string {
  if (erreur === 'action inconnue') return 'pas encore active sur le serveur'
  return erreur || 'refusée'
}

const nbLecons = () => Object.keys(getState().lecons).length
/** Progression vide : ne jamais l'envoyer, elle pourrait remplacer une vraie copie. */
export const rienAGarder = () => !nbLecons() && !Object.keys(getState().cards).length

let enCours: Promise<boolean> | null = null
let encore = false

/**
 * Envoie la progression si elle a changé depuis la dernière sauvegarde (ou toujours, avec `force`).
 * Renvoie vrai si la sauvegarde en ligne est à jour. Ne lance jamais d'erreur.
 */
export function sauvegarderEnLigne(force = false): Promise<boolean> {
  if (!peutSauvegarder() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return Promise.resolve(false)
  if (rienAGarder()) return Promise.resolve(false)
  if (enCours) {
    // Déjà en route : on renverra une fois après, si la progression a encore changé
    encore = true
    return enCours
  }
  enCours = (async () => {
    let ok = false
    do {
      encore = false
      const json = exportState()
      const sig = empreinte(json)
      if (!force && sig === getInfo().signature) {
        ok = true
        continue
      }
      const lecons = nbLecons()
      const avant = getInfo()
      if (lecons < avant.lecons) ecrire({ code: nouveauCode(), ancien: avant.code, lecons: 0, date: '', signature: '' })
      ecrire({ envoi: true })
      try {
        const r = (await post({ action: 'sauver', code: getInfo().code, donnees: await emballer(json) })) as { ok: boolean; error?: string; date?: string }
        if (!r.ok) throw new Error(message(r.error))
        ecrire({ date: r.date ?? new Date().toISOString(), signature: sig, lecons, erreur: '', envoi: false })
        ok = true
      } catch (e) {
        const m = (e as Error).message
        ecrire({ erreur: m, envoi: false })
        logError(`sauvegarde en ligne : ${m}`)
        ok = false
        encore = false
      }
      force = false
    } while (encore)
    return ok
  })().finally(() => {
    enCours = null
  })
  return enCours
}

export type Trouvee = { date: string; json: string; mots: number; lecons: number; jours: number }

/** Va chercher la sauvegarde d'un code, sans rien changer sur le téléphone. Lance une erreur lisible. */
export async function chercherSauvegarde(tape: string): Promise<Trouvee> {
  const code = normaliserCode(tape)
  if (!FORMAT_CODE.test(code)) throw new Error('Ce code n’a pas le bon format : 8 lettres ou chiffres, comme ABCD 2345.')
  if (!peutSauvegarder()) throw new Error('La sauvegarde en ligne n’est pas branchée.')
  let r: { ok: boolean; error?: string; date?: string; donnees?: string }
  try {
    r = (await post({ action: 'lire', code })) as typeof r
  } catch {
    throw new Error('Pas de réseau, ou le serveur ne répond pas. Réessaie plus tard.')
  }
  if (!r.ok || !r.donnees) {
    if (r.error === 'aucune sauvegarde pour ce code') throw new Error('Aucune sauvegarde pour ce code. Vérifie les lettres.')
    throw new Error(`Récupération impossible : ${message(r.error)}.`)
  }
  const json = await deballer(r.donnees)
  const s = JSON.parse(json) as { appris?: object; lecons?: object; days?: object }
  return {
    date: r.date ?? '',
    json,
    mots: Object.keys(s.appris ?? {}).length,
    lecons: Object.keys(s.lecons ?? {}).length,
    jours: Object.keys(s.days ?? {}).length,
  }
}

/** Remplace la progression du téléphone par celle trouvée ; le téléphone reprend ce code. */
export function appliquerSauvegarde(tape: string, t: Trouvee) {
  try {
    localStorage.setItem(CLE_AVANT, exportState())
  } catch {
    /* pas de place pour la copie : la récupération reste possible */
  }
  importState(t.json)
  ecrire({ code: normaliserCode(tape), date: t.date, signature: empreinte(exportState()), lecons: nbLecons(), ancien: '', erreur: '' })
  logAction(`progression récupérée (sauvegarde du ${t.date.slice(0, 10)})`)
}

/** Essais sur l'ordinateur (npm run dev, npm run verif) : rien ne part tout seul dans le vrai tableau. */
const ESSAI = import.meta.env.DEV || (typeof location !== 'undefined' && location.hostname === 'localhost')

/** Sauvegardes automatiques : au démarrage, au retour du réseau, quand l'app passe en arrière-plan. */
export function startSauvegarde() {
  if (typeof window === 'undefined' || ESSAI) return
  window.addEventListener('online', () => void sauvegarderEnLigne())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void sauvegarderEnLigne()
  })
  setTimeout(() => void sauvegarderEnLigne(), 8000)
}

/** Après une leçon ou une révision. */
export function sauvegarderApresSession() {
  if (!ESSAI) void sauvegarderEnLigne()
}
