// Correction d'une réponse tapée en valyrien.
// Quatre verdicts : juste ; accent (bonnes lettres, mais un trait ou un tilde oublié) ; presque (une lettre de travers :
// en trop, en moins, changée ou deux lettres inversées, sans que ce soit un autre mot ou une autre forme) ; faux.
import { MOTS, variantes, type Fiche } from '../data/lecons'

export type Verdict = 'juste' | 'accent' | 'presque' | 'faux'
export type Marque = { mot: string; etat: Verdict }
export type Jugement = {
  verdict: Verdict
  /** la réponse modèle, à montrer et à lire */
  modele: string
  /** la bonne réponse la plus proche, mot par mot, avec ce qui allait ou non */
  detail: Marque[]
  /** pourquoi c'est faux, quand l'app le sait */
  aide: string
}

const DOUBLES: Record<string, string> = { aa: 'ā', ee: 'ē', ii: 'ī', oo: 'ō', uu: 'ū', yy: 'ȳ' }

/** « uu » devient « ū » : deux voyelles pareilles de suite n'existent pas en valyrien (testé). */
export function doubler(s: string): string {
  return s.replace(/aa|ee|ii|oo|uu|yy/gi, (d) => {
    const long = DOUBLES[d.toLowerCase()]
    return d[0] === d[0].toUpperCase() ? long.toUpperCase() : long
  })
}

/** Minuscules, sans ponctuation, voyelles doublées converties. */
export function normaliser(s: string): string {
  return doubler(s.normalize('NFC').toLowerCase())
    .replace(/[^\p{L}\p{M}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Sans traits ni tildes. */
export function sansAccent(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '')
}

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** La réponse à montrer : sans les mots facultatifs cachés ( ), avec ceux entre [ ], dans l'ordre écrit. */
export function modele(brut: string): string {
  const s = brut
    .split('//')[0]
    .replace(/\([^)]*\)/g, '')
    .replace(/[[\]]/g, '')
    .replace(/\+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/ ([,.!?…])/g, '$1')
  return /[.!?…]$/.test(s) ? majuscule(s) : s
}

function permutations<T>(l: T[]): T[][] {
  if (l.length < 2) return [l]
  return l.flatMap((x, i) => permutations([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r]))
}

/** Avec et sans chaque mot facultatif. */
function facultatifs(s: string): string[] {
  const m = s.match(/[([]([^)\]]*)[)\]]/)
  if (!m) return [s]
  const [avant, apres] = [s.slice(0, m.index), s.slice(m.index! + m[0].length)]
  return [...facultatifs(avant + m[1] + apres), ...facultatifs(avant + apres)]
}

/** Toutes les réponses acceptées, déjà normalisées. Le dernier groupe (le verbe) reste à la fin. */
export function acceptees(brut: string): string[] {
  const out = new Set<string>()
  for (const version of brut.split('//'))
    for (const v of facultatifs(version)) {
      const groupes = v.split('+').map((g) => normaliser(g)).filter(Boolean)
      const fin = groupes.pop() ?? ''
      for (const p of permutations(groupes)) out.add([...p, fin].filter(Boolean).join(' '))
    }
  return [...out]
}

// Deux formes du même verbe pour la même personne (ipradis, ipradzi) : la seconde compte comme la première.
const MEME: Record<string, string> = {}
for (const m of MOTS)
  for (const ligne of Object.values(m.fiche.temps ?? {}))
    for (const c of ligne) {
      const [premiere, ...autres] = variantes(c).map(normaliser)
      for (const a of autres) if (a !== premiere) MEME[a] = premiere
    }
const canon = (mot: string) => MEME[mot] ?? mot

/** Nombre de lettres à changer pour passer de a à b. */
export function distance(a: string, b: string): number {
  let ligne = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const suivante = [i]
    for (let j = 1; j <= b.length; j++) suivante[j] = Math.min(ligne[j] + 1, suivante[j - 1] + 1, ligne[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    ligne = suivante
  }
  return ligne[b.length]
}

function etat(tape: string | undefined, attendu: string): 'juste' | 'accent' | 'faux' {
  if (!tape) return 'faux'
  if (canon(tape) === canon(attendu)) return 'juste'
  return sansAccent(canon(tape)) === sansAccent(canon(attendu)) ? 'accent' : 'faux'
}

/** Met en face les mots tapés et les mots attendus. */
function aligner(tapes: string[], attendus: string[]): (string | undefined)[] {
  const n = tapes.length
  const m = attendus.length
  const cout = (i: number, j: number) => ({ juste: 0, accent: 0.2, faux: distance(sansAccent(tapes[i]), sansAccent(attendus[j])) <= 3 ? 0.9 : 1.6 })[etat(tapes[i], attendus[j])]
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i + j))
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cout(i - 1, j - 1))
  const out: (string | undefined)[] = Array(m).fill(undefined)
  let [i, j] = [n, m]
  while (i > 0 && j > 0) {
    if (d[i][j] === d[i - 1][j - 1] + cout(i - 1, j - 1)) out[--j] = tapes[--i]
    else if (d[i][j] === d[i - 1][j] + 1) i--
    else j--
  }
  return out
}

const PERSONNES = ['« je »', '« tu »', '« il » ou « elle »', '« nous »', '« vous »', '« ils » ou « elles »']
const ROLES = ['le sujet', 'l’objet', 'le possesseur', 'le destinataire', 'le lieu', 'le moyen', 'la compagnie', 'l’appel']
const NOMBRES = ['singulier', 'pluriel']

/** Ce que veut dire une forme dans les tableaux d'un mot : « l'objet, au singulier », « à « je » ». */
export function etiquettes(f: Fiche, forme: string): string[] {
  const out: string[] = []
  const est = (c: string | undefined) => variantes(c).some((x) => normaliser(x) === forme)
  f.temps?.Present?.forEach((c, i) => est(c) && out.push(`à ${PERSONNES[i]}`))
  f.cas?.forEach((ligne, c) => ligne.slice(0, 2).forEach((x, n) => c < 2 && est(x) && out.push(f.type === 'pronom' ? ROLES[c] : `${ROLES[c]}, au ${NOMBRES[n]}`)))
  const familles = ['lune', 'soleil', 'terre', 'mer']
  ;(f.avant ?? []).slice(0, 2).forEach((ligne, c) => ligne.forEach((x, k) => est(x) && out.push(`genre ${familles[k >> 1]}, ${ROLES[c]}, au ${NOMBRES[k % 2]}`)))
  return out
}


/** Mot des leçons dont les deux formes sont des variantes (même mot, mauvaise fin). */
function memeMot(tape: string, attendu: string): string {
  if (tape === attendu) return ''
  for (const m of MOTS) {
    const a = etiquettes(m.fiche, attendu)
    const t = etiquettes(m.fiche, tape)
    if (a.length && t.length && m.fiche.type !== 'adjectif') return `${tape}, c’est ${lister(t)}. Ici, il faut ${attendu} : ${lister(a)}.`
    if (a.length && normaliser(m.id) === tape) return `${tape} est la forme du dictionnaire. Ici, il faut ${attendu} : ${lister(a)}.`
    if (a.length && t.length) return `Bon mot, mauvaise fin : ici, il faut ${attendu}.`
  }
  return ''
}
const lister = (l: string[]) => [...new Set(l)].slice(0, 2).join(', ou ')

/** Une seule lettre de travers : ajoutée, enlevée, changée, ou deux lettres voisines inversées. */
function uneLettre(a: string, b: string): boolean {
  if (distance(a, b) === 1) return true
  if (a.length !== b.length) return false
  const ecarts = [...a].map((x, i) => (x === b[i] ? -1 : i)).filter((i) => i >= 0)
  return ecarts.length === 2 && ecarts[1] === ecarts[0] + 1 && a[ecarts[0]] === b[ecarts[1]] && a[ecarts[1]] === b[ecarts[0]]
}

export function juger(saisie: string, brut: string): Jugement {
  const tape = normaliser(saisie)
  const liste = acceptees(brut)
  const m = modele(brut)
  const c = (s: string) => s.split(' ').map(canon).join(' ')
  const trier = (l: string[]) => [...l].sort().join(' ')
  let proche = liste[0]
  let mini = Infinity
  for (const a of liste) {
    // Mêmes mots dans un autre ordre : c'est cette réponse-là qui était visée
    const d = trier(c(tape).split(' ')) === trier(c(a).split(' ')) ? (c(tape) === c(a) ? -1 : 0) : distance(sansAccent(c(tape)), sansAccent(c(a))) + distance(c(tape), c(a)) / 100
    if (d < mini) [mini, proche] = [d, a]
  }
  const attendus = proche.split(' ')
  const tapes = tape ? tape.split(' ') : []
  const faces = aligner(tapes, attendus)
  // Les majuscules des noms propres et du premier mot, comme dans le modèle
  const capitales = new Map(m.split(/[\s]+/).map((x) => [normaliser(x), x.replace(/[^\p{L}\p{M}]/gu, '')]))
  const detail: Marque[] = attendus.map((mot, i) => ({ mot: capitales.get(mot) ?? mot, etat: etat(faces[i], mot) }))
  const juste = c(tape) === c(proche)
  let verdict: Verdict = juste ? 'juste' : tape && sansAccent(c(tape)) === sansAccent(c(proche)) ? 'accent' : 'faux'
  let aide = ''
  if (verdict === 'faux') {
    if (tapes.length > 1 && trier(tapes) === trier(attendus)) aide = 'Les mots sont bons, mais pas leur ordre : le verbe va à la fin.'
    else
      for (const [i, x] of detail.entries()) {
        if (x.etat !== 'faux' || !faces[i]) continue
        aide = memeMot(faces[i]!, attendus[i])
        if (aide) break
        const autre = baseDe(faces[i]!)
        if (autre && autre !== baseDe(attendus[i])) {
          aide = `${faces[i]} vient de ${autre.id}, « ${autre.fr} ».`.replace(`${autre.id} vient de ${autre.id},`, `${autre.id} veut dire`)
          break
        }
      }
    // Ni autre mot, ni autre forme, ni ordre : juste une lettre de travers
    const i = detail.findIndex((x) => x.etat === 'faux')
    if (!aide && tape && i >= 0 && faces[i] && uneLettre(sansAccent(c(tape)), sansAccent(c(proche)))) {
      verdict = 'presque'
      aide = `Une lettre de travers : ${detail[i].mot}, et non ${faces[i]}.`
    }
  } else if (verdict === 'accent') {
    const i = detail.findIndex((x) => x.etat === 'accent')
    if (i >= 0) {
      // Compter les marques : en valyrien, un trait change le sens d'une forme
      const marques = (s: string) => [...s].filter((x) => /[āēīōūȳñ]/.test(x)).length
      const ecart = marques(normaliser(attendus[i])) - marques(faces[i]!)
      aide = `${ecart > 0 ? 'Il manque un accent' : ecart < 0 ? 'Il y a un accent en trop' : 'L’accent est mal placé'} : ${detail[i].mot}, et non ${faces[i]}.`
    }
  }
  return { verdict, modele: m, detail, aide }
}

/** Les mots de base d'une phrase, pour le bouton « Indice » : chaque mot du lexique, dans un ordre fixe. */
export function indices(brut: string): { mot: string; fr: string }[] {
  const out: { mot: string; fr: string }[] = []
  for (const w of normaliser(modele(brut)).split(' ')) {
    const m = baseDe(w)
    if (m && !out.some((x) => x.mot === m.id)) out.push({ mot: m.id, fr: m.fr })
  }
  return out.sort((a, b) => a.mot.localeCompare(b.mot, 'fr'))
}

const BASES = new Map<string, (typeof MOTS)[number]>()
function remplir() {
  // Le dictionnaire d'abord, puis les formes courantes : présent, sujet et objet
  for (const m of MOTS) BASES.set(normaliser(m.id), m)
  const ajouter = (c: string | undefined, m: (typeof MOTS)[number]) => variantes(c).forEach((x) => BASES.has(normaliser(x)) || BASES.set(normaliser(x), m))
  for (const m of MOTS) {
    const f = m.fiche
    f.temps?.Present?.forEach((c) => ajouter(c, m))
    f.cas?.slice(0, 2).forEach((l) => l.slice(0, 2).forEach((c) => ajouter(c, m)))
    for (const t of [f.avant, f.apres]) t?.slice(0, 2).forEach((l) => l.forEach((c) => ajouter(c, m)))
    // « et » collé au mot : dernière voyelle allongée (ābra, ābrā)
    for (const c of [f.cas?.[0]?.[0], f.cas?.[0]?.[1], f.cas?.[1]?.[0], f.cas?.[1]?.[1]]) ajouter(avecEt(c), m)
  }
  const gens: Record<string, string> = { dovaogēdi: 'Dovaogēdy', valyri: 'Valyry' }
  for (const [f, id] of Object.entries(gens)) BASES.set(f, MOTS.find((m) => m.id === id)!)
}

/** « X et » : la dernière voyelle du mot s'allonge (ābra, ābrā ; jaos, jāos non : seulement les mots en voyelle finale). */
export function avecEt(forme: string | undefined): string {
  const l: Record<string, string> = { a: 'ā', e: 'ē', i: 'ī', o: 'ō', u: 'ū', y: 'ȳ' }
  return forme && l[forme.at(-1)!] ? forme.slice(0, -1) + l[forme.at(-1)!] : ''
}

/** Le mot des leçons dont une forme est donnée, s'il existe. */
export function baseDe(forme: string) {
  if (!BASES.size) remplir()
  return BASES.get(normaliser(forme))
}
