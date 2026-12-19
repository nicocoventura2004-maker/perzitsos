// Sons enregistrés à l'avance avec la voix B validée (Tamás, réglé mot par mot : scripts/voix.mjs).
// Un fichier par texte dans public/audio, nommé d'après la voix et le texte.
import { LECONS, MOTS, sansMarque, VOLCANS } from '../data/lecons'
import { modele, normaliser } from './juger'

/** Nom de la voix : à changer si la voix ou ses réglages changent, pour que tous les sons soient refaits. */
export const VOIX = 'tamas-b1'
/** Cache du navigateur où sont gardés les sons, pour le hors ligne. */
export const CACHE_AUDIO = 'perzitsos-audio'
export const PHRASE_ESSAI = 'Rytsas! Zaldrīzes ēdrus.'

/** Tous les textes que l'app lit : mots, scènes, phrases, exemples, répliques de la série. */
export function textesAudio(): string[] {
  const t = [
    PHRASE_ESSAI,
    ...MOTS.map((m) => m.id),
    ...VOLCANS.map((v) => v.citation),
    ...LECONS.flatMap((l) => [
      ...l.scene.map((r) => r.hv),
      ...l.phrases.map((p) => modele(p.hv)),
      l.choix.hv,
      ...l.texte.filter((x) => x.genre === 'exemple').map((x) => sansMarque(x.a)),
    ]),
  ].map((x) => x.trim())
  const vus = new Set<string>()
  return t.filter((x) => x && !vus.has(cle(x)) && vus.add(cle(x)))
}

/** Deux textes qui se disent pareil partagent leur son ; seule la question se dit autrement. */
const cle = (texte: string) => normaliser(texte) + (/\?\s*$/.test(texte) ? '?' : '')

// Empreinte de 53 bits (cyrb53)
function empreinte(s: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

/** Nom du fichier son d'un texte, dans public/audio. */
export function fichierAudio(texte: string): string {
  return `${empreinte(VOIX + '|' + cle(texte))}.mp3`
}

let connus: Set<string> | null = null
/** Ce texte a-t-il un son ? Les formes isolées des tableaux n'en ont pas encore. */
export function aUnSon(texte: string): boolean {
  connus ??= new Set(textesAudio().map(fichierAudio))
  return connus.has(fichierAudio(texte))
}
