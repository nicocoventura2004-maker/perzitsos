// Correction d'une traduction tapée en français. Souple sur ce que le valyrien ne dit pas :
// accents, majuscules, ponctuation, articles (le valyrien n'en a pas), « il » ou « elle », masculin ou féminin.
// Accepte aussi les autres sens des mots de la phrase (fille ou enfant), et une lettre de travers dans un mot long.
// Le singulier et le pluriel restent distincts : en valyrien, ils changent le mot.
import { MOT_PAR_ID } from '../data/lecons'
import { baseDe, distance, modele, normaliser } from './juger'

/** Les sens d'un mot, sans les précisions entre parenthèses : « fille (de quelqu'un) » donne « fille ». */
export const sens = (fr: string) => fr.replace(/\(.*?\)/g, '').split(',').map((x) => x.trim()).filter(Boolean)

const ARTICLES = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd'])
const ELISION: Record<string, string> = { j: 'je', m: 'me', t: 'te', s: 'se', n: 'ne', qu: 'que', c: 'ce' }
// Le valyrien ne dit pas si « il » est un homme ou une femme
const MEME: Record<string, string> = { elle: 'il', elles: 'ils' }

/** Un mot ramené au masculin, en gardant la marque du pluriel. */
function masculin(w: string): string {
  let pluriel = /[sx]$/.test(w) && w.length > 3
  let m = pluriel ? w.slice(0, -1) : w
  m = m
    .replace(/euse$/, 'eux')
    .replace(/^(nouv|b)elle$/, '$1eau')
    .replace(/^nouvel$/, 'nouveau')
    .replace(/^douce$/, 'doux')
    .replace(/ive$/, 'if')
    .replace(/nche$/, 'nc')
    .replace(/ette$/, 'et')
    .replace(/enne$/, 'en')
    .replace(/gue$/, 'g')
  if (m.length > 3) m = m.replace(/e$/, '')
  // heureux, doux : pareils au singulier et au pluriel
  if (m.endsWith('x')) [m, pluriel] = [m.slice(0, -1), true]
  return pluriel ? m + 's' : m
}

/** Les mots qui comptent, simplifiés : « L'homme voit la femme. » donne homm voit femm. */
export function motsFr(s: string): string[] {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^a-z]+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w && !ARTICLES.has(w))
    .map((w) => masculin(MEME[ELISION[w] ?? w] ?? ELISION[w] ?? w))
}

/** Deux mots qui ne diffèrent que d'une lettre, sans que ce soit un pluriel. */
function frappe(a: string, b: string): boolean {
  if (Math.min(a.length, b.length) < 5) return false
  const nu = (x: string) => x.replace(/[sx]$/, '')
  return nu(a) !== nu(b) && distance(a, b) === 1
}

export type JugementFr = {
  juste: boolean
  /** la réponse à montrer */
  modele: string
  /** les autres réponses acceptées, à montrer aussi */
  autres: string[]
  /** une lettre de travers, acceptée */
  frappe: string
}

/** Un autre sens du même mot, au même nombre : sangliers ou cochons. */
function synonyme(t: string, a: string, synonymes: Map<string, Set<string>>): boolean {
  if (synonymes.get(a)?.has(t)) return true
  const [ta, aa] = [t.endsWith('s'), a.endsWith('s')]
  return ta && aa && !!synonymes.get(a.slice(0, -1))?.has(t.slice(0, -1))
}

/** Compare une saisie à des réponses possibles. `synonymes` : mot simplifié -> autres mots qui vont. */
function comparer(saisie: string, reponses: string[], synonymes: Map<string, Set<string>>): JugementFr {
  const tape = motsFr(saisie)
  const [modeleFr, ...autres] = reponses
  let faute = ''
  for (const r of reponses) {
    const att = motsFr(r)
    if (att.length !== tape.length || !att.length) continue
    let ok = true
    let f = ''
    for (const [i, a] of att.entries()) {
      const t = tape[i]
      if (t === a || synonyme(t, a, synonymes)) continue
      if (frappe(t, a)) {
        f ||= a
        continue
      }
      ok = false
      break
    }
    if (ok && !f) return { juste: true, modele: modeleFr, autres, frappe: '' }
    if (ok) faute ||= f
  }
  return { juste: !!faute, modele: modeleFr, autres, frappe: faute }
}

/** Les sens de chaque mot valyrien, rangés par mot français simplifié. */
function groupes(ids: string[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>()
  for (const id of ids) {
    const uns = sens(MOT_PAR_ID[id].fr).map(motsFr).filter((m) => m.length === 1).map((m) => m[0])
    for (const u of uns) {
      const g = out.get(u) ?? new Set<string>()
      uns.forEach((x) => g.add(x))
      out.set(u, g)
    }
  }
  return out
}

/** Les réponses acceptées pour un mot : chaque sens, avec ou sans sa précision entre parenthèses, avec ou sans « se ». */
export function reponsesMot(id: string): string[] {
  const out: string[] = []
  for (const brut of MOT_PAR_ID[id].fr.split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean)) {
    const court = brut.replace(/\s*\(.*?\)\s*/g, ' ').trim()
    const long = brut.replace(/[()]/g, '').replace(/\s+/g, ' ').trim()
    for (const v of [court, long]) {
      out.push(v)
      const sansSe = v.replace(/^(se |s’|s')/, '')
      if (sansSe !== v) out.push(sansSe)
    }
  }
  return [...new Set(out)]
}

/** Traduire un mot valyrien en français. */
export function jugerMot(saisie: string, id: string): JugementFr {
  const j = comparer(saisie, reponsesMot(id), new Map())
  return { ...j, modele: MOT_PAR_ID[id].fr, autres: [] }
}

/** La phrase française sans sa précision finale : « Je mange du bon pain. (adjectif après le nom) ». */
export const sansNote = (fr: string) => fr.replace(/\s*\([^)]*\)\s*$/, '').trim()

/** Traduire une phrase valyrienne en français. `fr` : la réponse, puis les autres réponses acceptées. */
export function jugerPhrase(saisie: string, hv: string, fr: string[]): JugementFr {
  const ids = [...new Set(normaliser(modele(hv)).split(' ').map((w) => baseDe(w)?.id).filter((x): x is string => !!x))]
  return comparer(saisie, fr.map(sansNote), groupes(ids))
}
