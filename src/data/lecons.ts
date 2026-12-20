// Lecture des leçons écrites dans lecons1.ts, lecons2.ts et lecons3.ts (format décrit en tête de lecons1.ts).
import { LECONS_1 } from './lecons1'
import { LECONS_2 } from './lecons2'
import { LECONS_3 } from './lecons3'
import FORMES from './formes.json'

export type Genre = 'lune' | 'soleil' | 'terre' | 'mer'

/** Tableaux d'un mot (src/data/formes.json, fait par scripts/formes.py). */
export type Fiche = {
  type: 'nom' | 'verbe' | 'adjectif' | 'pronom' | 'mot'
  ipa?: string
  genre?: Genre
  /** nom et pronom : une ligne par cas (CAS), colonnes singulier, pluriel, paucal, collectif */
  cas?: string[][]
  /** adjectif, avant et après le nom : une ligne par cas, 8 colonnes (4 familles, singulier puis pluriel) */
  avant?: string[][]
  apres?: string[][]
  /** verbe : temps de l'indicatif (6 personnes) et impératif (singulier, pluriel) */
  temps?: Record<string, string[]>
}

export type Mot = { id: string; fr: string; note: string; lecon: string; volcan: number; fiche: Fiche }
export type Replique = { qui: string; hv: string; fr: string }
/** `aussi` : autres traductions françaises acceptées */
export type Phrase = { fr: string; aussi: string[]; hv: string }
/** `plus` : pour une ligne de tableau apprise dans une autre leçon (identifiant, ou « v4 » pour un volcan pas encore écrit) ;
 * `ou` : où elle est apprise, en clair ; `gris` : apprise plus tard que la leçon qui la montre. */
export type Ligne = { genre: 'texte' | 'tableau' | 'exemple' | 'titre' | 'note'; a: string; b: string; plus?: string; ou?: string; gris?: boolean }
export type Lecon = {
  id: string
  volcan: number
  /** rang dans le volcan, à partir de 1 */
  rang: number
  titre: string
  regle: string
  /** ce que la leçon apprend en grammaire, en une ou deux phrases, montré avant de commencer */
  apercu: string
  mots: string[]
  texte: Ligne[]
  contexte: string
  scene: Replique[]
  phrases: Phrase[]
  choix: { hv: string; bon: string; faux: string[] }
  formes: string[]
}
export type Volcan = { n: number; titre: string; resume: string; citation: string; source: string; traduction: string }

/** Les 14 volcans du plan validé ; seuls les premiers ont déjà leurs leçons. */
export const VOLCANS: Volcan[] = [
  { n: 1, titre: 'Qui fait quoi', resume: 'La phrase de base : sujet, objet, verbe', citation: 'Valar morghūlis. Valar dohaeris.', traduction: 'Tous les hommes meurent. Tous les hommes servent.', source: 'Thoros et Melisandre, Game of Thrones, saison 3' },
  { n: 2, titre: 'Moi, toi, nous', resume: 'Tout le présent, et les verbes être, avoir, aller', citation: 'Nyke Daenerys Jelmāzmo hen Targārio Lentrot, hen Valyrio Uēpo ānogār iksan.', traduction: 'Je suis Daenerys du Typhon, de la maison Targaryen, du sang de l’antique Valyria.', source: 'Daenerys, Game of Thrones, saison 3' },
  { n: 3, titre: 'Les quatre familles', resume: 'Lune, soleil, terre, mer, et les adjectifs', citation: 'Drakarys!', traduction: 'Feu-dragon !', source: 'Daenerys, Game of Thrones, saison 3' },
  { n: 4, titre: 'À qui ?', resume: 'Le possesseur et le destinataire', citation: '', traduction: '', source: '' },
  { n: 5, titre: 'Non, et pourquoi', resume: 'La négation et tous les mots de question', citation: '', traduction: '', source: '' },
  { n: 6, titre: 'Ordonner', resume: 'L’impératif et l’appel : la langue des dragons et des armées', citation: '', traduction: '', source: '' },
  { n: 7, titre: 'Où ?', resume: 'Le lieu, et les petits mots placés après le nom', citation: '', traduction: '', source: '' },
  { n: 8, titre: 'C’est fait', resume: 'Raconter au passé', citation: '', traduction: '', source: '' },
  { n: 9, titre: 'Demain', resume: 'Le futur, les nombres et le ciel', citation: '', traduction: '', source: '' },
  { n: 10, titre: 'Avec quoi, avec qui', resume: 'Les deux derniers cas, puis pouvoir, vouloir, devoir', citation: '', traduction: '', source: '' },
  { n: 11, titre: 'Tous et quelques-uns', resume: 'Les deux nombres que le français n’a pas, et la comparaison', citation: '', traduction: '', source: '' },
  { n: 12, titre: 'Autrefois', resume: 'Les quatre autres temps', citation: '', traduction: '', source: '' },
  { n: 13, titre: 'Celui qui', resume: 'Le passif et les phrases longues', citation: '', traduction: '', source: '' },
  { n: 14, titre: 'La Valyrie entière', resume: 'Deviner un mot inconnu, nuancer, écrire librement', citation: '', traduction: '', source: '' },
]

export const CAS = ['Sujet (nominatif)', 'Objet (accusatif)', 'Possesseur (génitif)', 'Destinataire (datif)', 'Lieu (locatif)', 'Moyen (instrumental)', 'Compagnie (comitatif)', 'Appel (vocatif)']
export const TEMPS: [string, string][] = [
  ['Present', 'Présent'],
  ['Perfect', 'Parfait (passé)'],
  ['Imperfect', 'Imparfait'],
  ['Future', 'Futur'],
  ['Aorist', 'Aoriste (habitude)'],
  ['Pluperfect', 'Plus-que-parfait'],
  ['Past Habitual', 'Habitude passée'],
]
export const GENRES: Genre[] = ['lune', 'soleil', 'terre', 'mer']
export const NOM_GENRE: Record<Genre, string> = { lune: 'lune (lunaire)', soleil: 'soleil (solaire)', terre: 'terre (terrestre)', mer: 'mer (aquatique)' }

export const FICHES = FORMES as unknown as Record<string, Fiche>
export const MOTS: Mot[] = []
export const LECONS: Lecon[] = []

// Apostrophes et espaces typographiques, pour écrire simplement dans les fichiers de contenu
const joli = (s: string) =>
  s
    .replace(/'/g, '’')
    .replace(/ ([?!:;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')

// Pas de retour à la ligne juste après le tiret d'une terminaison : « (-si) », pas « (- / si) »
const colle = (s: string) => s.replace(/(^|[\s({])-(?=\p{L})/gu, '$1-\u2060')

for (const [i, brut] of [LECONS_1, LECONS_2, LECONS_3].entries()) {
  const volcan = i + 1
  let l: Lecon | null = null
  let rang = 0
  for (const ligne of brut.split('\n')) {
    if (!ligne.trim()) continue
    const k = ligne[0]
    const p = ligne.slice(2).split('|').map((x) => x.trim())
    if (k === '=') {
      l = { id: p[0], volcan, rang: ++rang, titre: colle(joli(p[1])), regle: colle(joli(p[2])), apercu: '', mots: [], texte: [], contexte: '', scene: [], phrases: [], choix: { hv: '', bon: '', faux: [] }, formes: [] }
      LECONS.push(l)
      continue
    }
    if (!l) throw new Error(`Ligne avant la première leçon : ${ligne}`)
    if (k === 'm') {
      l.mots.push(p[0])
      MOTS.push({ id: p[0], fr: joli(p[1]), note: joli(p[2] ?? ''), lecon: l.id, volcan, fiche: FICHES[p[0]] ?? { type: 'mot' } })
    } else if (k === 'r') l.texte.push({ genre: 'texte', a: colle(joli(p.join('|'))), b: '' })
    else if (k === 't') l.texte.push({ genre: 'tableau', a: p[0], b: colle(joli(p[1])), ...(p[2] ? { plus: p[2] } : {}) })
    else if (k === 'h') l.texte.push({ genre: 'titre', a: colle(joli(p.join('|'))), b: '' })
    else if (k === 'n') l.texte.push({ genre: 'note', a: colle(joli(p.join('|'))), b: '' })
    else if (k === 'e') l.texte.push({ genre: 'exemple', a: p[0], b: joli(p[1]) })
    else if (k === 'a') l.apercu = colle(joli(p.join('|')))
    else if (k === 'c') l.contexte = joli(p[0])
    else if (k === 'd') l.scene.push({ qui: joli(p[0]), hv: p[1], fr: joli(p[2]) })
    else if (k === 'p') {
      const [fr, ...aussi] = p[0].split('//').map((x) => joli(x.trim()))
      l.phrases.push({ fr, aussi, hv: p[1] })
    }
    else if (k === 'q') {
      const [bon, ...faux] = joli(p[1]).split('//').map((x) => x.trim())
      l.choix = { hv: p[0], bon, faux }
    } else if (k === 'f') l.formes = p[0].split(' ')
    else throw new Error(`Ligne inconnue : ${ligne}`)
  }
}

export const LECON_PAR_ID: Record<string, Lecon> = Object.fromEntries(LECONS.map((l) => [l.id, l]))

// Lignes de tableau apprises ailleurs : où, et grisées si c'est plus tard
for (const [i, l] of LECONS.entries())
  for (const t of l.texte) {
    if (!t.plus) continue
    const v = /^v(\d+)$/.exec(t.plus)
    const cible = LECON_PAR_ID[t.plus]
    if (v) Object.assign(t, { ou: `volcan ${v[1]}`, gris: true })
    else if (cible) Object.assign(t, { ou: `volcan ${cible.volcan}, leçon ${cible.rang}`, gris: LECONS.indexOf(cible) > i })
    else throw new Error(`Leçon inconnue dans ${l.id} : ${t.plus}`)
  }
export const MOT_PAR_ID: Record<string, Mot> = Object.fromEntries(MOTS.map((m) => [m.id, m]))
/** Rang de chaque leçon dans tout le parcours, à partir de 0. */
export const RANG: Record<string, number> = Object.fromEntries(LECONS.map((l, i) => [l.id, i]))
export const leconsDu = (n: number) => LECONS.filter((l) => l.volcan === n)
/** Nombre de volcans qui ont déjà leurs leçons. */
export const VOLCANS_PRETS = Math.max(...LECONS.map((l) => l.volcan))

/** Texte sans les marques de couleur { }. */
export const sansMarque = (s: string) => s.replace(/[{}]/g, '')

/** Toutes les formes d'une case « a / b ». */
export const variantes = (c: string | undefined) => (c ?? '').split(' / ').filter(Boolean)
