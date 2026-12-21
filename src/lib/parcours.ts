// Déroulé d'une leçon : une suite d'étapes écrites en texte, pour pouvoir reprendre au même endroit.
// « type|argument », avec un « ! » à la fin par erreur déjà faite : l'étape est reposée.
import { LECON_PAR_ID, type Lecon } from '../data/lecons'
import { formesLecon, type Forme } from './formes'
import { normaliser } from './juger'
import { apprendre, melanger } from './srs'
import { bumpDay, getState, setState, type Cours } from './store'

export type TypeEtape = 'scene' | 'mot' | 'ecrire' | 'regle' | 'forme' | 'phrase' | 'traduire' | 'choix' | 'dictee' | 'relire'
/** `bis` : nombre de fois où l'étape a déjà été ratée */
export type Etape = { type: TypeEtape; arg: string; bis: number }

/** Une erreur est reposée à la fin, comme sur Duolingo, jusqu'à ce nombre de fois. */
export const REPRISES = 3

export function lire(e: string): Etape {
  const bis = e.length - e.replace(/!+$/, '').length
  const [type, arg = ''] = e.slice(0, e.length - bis).split('|')
  return { type: type as TypeEtape, arg, bis }
}

/** Les étapes où l'on répond. */
export const estQuestion = (t: TypeEtape) => t !== 'scene' && t !== 'mot' && t !== 'regle' && t !== 'relire'

/** Réplique à écrire sous la dictée : deux à cinq mots, la plus proche de trois. */
export function repliqueDictee(l: Lecon): number {
  const n = (hv: string) => normaliser(hv).split(' ').length
  const bonnes = l.scene.map((r, i) => ({ i, n: n(r.hv) })).filter((x) => x.n >= 2 && x.n <= 5)
  return bonnes.sort((a, b) => Math.abs(a.n - 3) - Math.abs(b.n - 3))[0]?.i ?? -1
}

/** Formes de la leçon : d'abord celles des mots nouveaux, sans demander deux fois le même mot. */
function choisirFormes(l: Lecon, n: number, hasard: () => number): Forme[] {
  const out: Forme[] = []
  const nouveau = (f: Forme) => l.mots.some((m) => f.mot.split(' + ').includes(m))
  for (const f of melanger(formesLecon(l.id), hasard).sort((a, b) => Number(nouveau(b)) - Number(nouveau(a)))) {
    if (out.length >= n) break
    // Au moins une forme d'un mot plus ancien, quand il y en a
    if (out.length === n - 1 && out.every(nouveau) && nouveau(f) && formesLecon(l.id).some((x) => !nouveau(x))) continue
    if (!out.some((x) => x.mot === f.mot && (x.demande === f.demande || l.formes.length > 1))) out.push(f)
  }
  return out
}

export function etapes(l: Lecon, silencieux = false, hasard = Math.random): string[] {
  const [a, b, ...c] = l.mots
  const formes = choisirFormes(l, 3, hasard).map((f) => `forme|${f.id}`)
  const ph = l.phrases.map((_, i) => `phrase|${i}`)
  const d = repliqueDictee(l)
  const dictee = silencieux || d < 0 ? [] : [`dictee|${d}`]
  const mots = (x: string[]) => [...x.map((m) => `mot|${m}`), ...melanger(x, hasard).map((m) => `ecrire|${m}`)]
  // La première leçon explique d'abord comment taper les voyelles longues
  const debut = l.id === 'premiers-sons' ? ['regle'] : []
  const milieu = debut.length ? [] : ['regle']
  return ['scene', ...debut, ...mots([a, b]), ...mots(c), ...milieu, ...formes, ph[0], 'choix', ph[1], ...dictee, ...ph.slice(2), `traduire|${Math.min(1, ph.length - 1)}`, 'relire']
}

/** « Je connais déjà » : les mots et deux phrases, sans rien montrer avant. */
export function etapesTest(l: Lecon, hasard = Math.random): string[] {
  return [...melanger(l.mots, hasard).map((m) => `ecrire|${m}`), ...melanger(l.phrases.map((_, i) => `phrase|${i}`), hasard).slice(0, 2)]
}

const formeParId = (lecon: string, id: string) => formesLecon(lecon).find((f) => f.id === id)

/** Une étape gardée sur le téléphone est-elle encore dans le contenu ? (après une mise à jour) */
export function valable(lecon: string, e: string): boolean {
  const l = LECON_PAR_ID[lecon]
  if (!l) return false
  const { type, arg } = lire(e)
  if (type === 'mot' || type === 'ecrire') return l.mots.includes(arg)
  if (type === 'phrase' || type === 'traduire') return !!l.phrases[Number(arg)]
  if (type === 'dictee') return !!l.scene[Number(arg)]
  if (type === 'forme') return !!formeParId(lecon, arg)
  return ['scene', 'regle', 'choix', 'relire'].includes(type)
}

/** `zero` : repartir du début, même si la leçon était en cours. */
export function commencer(id: string, test = false, zero = false) {
  const l = LECON_PAR_ID[id]
  const s = getState()
  if (!test && !zero && s.cours?.lecon === id && !s.cours.test && s.cours.faites < s.cours.etapes.length) {
    // Reprise : les étapes disparues du contenu sont laissées de côté
    const c = s.cours
    if (c.etapes.every((e) => valable(id, e))) return
  }
  const cours: Cours = { lecon: id, etapes: test ? etapesTest(l) : etapes(l, s.settings.silent), faites: 0, good: 0, asked: 0, rates: [], ms: 0, test }
  setState((x) => ({ ...x, cours }))
}

/**
 * Étape suivante. `juste` : réponse bonne (ou accent oublié), absent pour une étape sans question.
 * Une erreur revient à la fin de la leçon, avant la relecture, jusqu'à REPRISES fois. Renvoie « rate » si le test « Je connais déjà » échoue.
 */
export function avancer(juste?: boolean, ms = 0): 'ok' | 'rate' {
  const c = getState().cours
  if (!c) return 'ok'
  const brut = c.etapes[c.faites]
  const e = lire(brut)
  const q = juste !== undefined
  if (q) bumpDay({ reviews: 1, correct: juste ? 1 : 0, ms })
  else bumpDay({ ms })
  if (c.test && q && !juste) {
    setState((s) => ({ ...s, cours: null }))
    return 'rate'
  }
  const etapesSuite = [...c.etapes]
  const rates = [...c.rates]
  if (q && !juste && e.bis < REPRISES) {
    const fin = etapesSuite.at(-1) === 'relire' ? etapesSuite.length - 1 : etapesSuite.length
    etapesSuite.splice(Math.max(fin, c.faites + 1), 0, brut + '!')
    if (!e.bis) rates.push(e.type === 'ecrire' ? e.arg : 'regle')
  }
  setState((s) => ({
    ...s,
    cours: {
      ...c,
      etapes: etapesSuite,
      rates,
      faites: c.faites + 1,
      good: c.good + (q && !e.bis && juste ? 1 : 0),
      asked: c.asked + (q && !e.bis ? 1 : 0),
      ms: c.ms + ms,
    },
  }))
  return 'ok'
}

/** Fin de leçon : elle est notée faite, ses mots passent en révision. Renvoie le bilan. */
/** « Je ne peux pas écouter maintenant » : enlève la dictée en cours et celles qui restent dans la leçon, sans les compter. */
export function sansDictee() {
  const c = getState().cours
  if (!c) return
  const etapesSuite = [...c.etapes.slice(0, c.faites), ...c.etapes.slice(c.faites).filter((x) => lire(x).type !== 'dictee')]
  setState((s) => ({ ...s, cours: s.cours && { ...s.cours, etapes: etapesSuite } }))
}

export function terminer(): { lecon: string; good: number; asked: number; ms: number } | null {
  const c = getState().cours
  if (!c || c.faites < c.etapes.length) return null
  const l = LECON_PAR_ID[c.lecon]
  apprendre(l, c.rates, c.test)
  setState((s) => {
    const avant = s.lecons[c.lecon]
    const mieux = !avant || c.good / Math.max(1, c.asked) >= avant.good / Math.max(1, avant.total)
    return { ...s, cours: null, lecons: { ...s.lecons, [c.lecon]: mieux ? { at: avant?.at ?? Date.now(), good: c.good, total: c.asked } : avant } }
  })
  return { lecon: c.lecon, good: c.good, asked: c.asked, ms: c.ms }
}
