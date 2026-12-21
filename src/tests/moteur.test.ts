// Moteur : sauvegarde, parcours d'une leçon, révisions, sons.
import { beforeEach, describe, expect, it } from 'vitest'
import { existsSync, statSync } from 'node:fs'
import { LECONS, LECON_PAR_ID, MOTS } from '../data/lecons'
import { calculerSon } from '../lib/sons'
import { aUnSon, fichierAudio, textesAudio } from '../lib/audio'
import { formesLecon } from '../lib/formes'
import { juger, modele } from '../lib/juger'
import { migrate } from '../lib/migrate'
import { avancer, commencer, estQuestion, etapes, lire, REPRISES, sansDictee, terminer, valable } from '../lib/parcours'
import { joursFaits, moisCalendrier, premierMois, record, serieAMontrer } from '../lib/serie'
import { aRevoir, choixSens, entrainement, lettre, lettreMot, LETTRES, ouverte, prochaineLecon, question, reviser, SEUILS } from '../lib/srs'
import { resultat } from '../screens/Revision'
import { CHOIX_DEFAUT } from '../lib/store'
import { dayKey, exportState, fresh, getState, importState, resetState, setState, streak } from '../lib/store'

const JOUR = 86400_000
function finir(id: string, juste: (e: string) => boolean = () => true, test = false) {
  commencer(id, test)
  for (let n = 0; n < 300; n++) {
    const c = getState().cours!
    const e = lire(c.etapes[c.faites])
    const r = avancer(estQuestion(e.type) ? juste(c.etapes[c.faites]) : undefined, 1000)
    if (r === 'rate') return null
    const b = terminer()
    if (b) return b
  }
  throw new Error('leçon sans fin')
}

beforeEach(() => resetState())

describe('sauvegarde', () => {
  it('une copie relue redonne la même progression', () => {
    finir(LECONS[0].id)
    const copie = exportState()
    const avant = getState()
    resetState()
    importState(copie)
    expect(getState()).toEqual(avant)
  })
  it('un texte étranger est refusé sans rien changer', () => {
    finir(LECONS[0].id)
    const avant = getState()
    for (const t of ['', 'bonjour', '[]', 'null', '{"version":2}', '{}']) expect(() => importState(t)).toThrow()
    expect(getState()).toBe(avant)
  })
  it('des champs abîmés sont remplacés, le reste est gardé', () => {
    const s = migrate({ version: 1, cards: { 'e:vala': { due: 'x' }, 'c:vala': { due: 5, stability: 1, difficulty: 1, scheduled_days: 1, learning_steps: 0, reps: 1, lapses: 0, state: 2 } }, appris: { vala: '2026-12-19' }, settings: { limite: 30 } }, fresh())
    expect(s.cards['e:vala']).toBeUndefined()
    expect(s.cards['c:vala']).toBeUndefined()
    expect(s.cards['m:vala'].due).toBe(5)
    expect(s.appris.vala).toBe('2026-12-19')
    expect(s.settings).toEqual({ ...fresh().settings, limite: 30 })
    // Choix des révisions : absent avant, puis gardé ; un choix abîmé revient au choix par défaut
    expect(s.settings.revision).toEqual(CHOIX_DEFAUT)
    const garde = { minutes: 10, quoi: { ...CHOIX_DEFAUT.quoi, lire: false }, ou: 'volcan:2', lettres: { ...CHOIX_DEFAUT.lettres, A: false, B: false } }
    expect(migrate({ version: 1, settings: { revision: garde } }, fresh()).settings.revision).toEqual(garde)
    // Avant les notes : toutes les lettres
    const { lettres: _l, ...sans } = garde
    expect(migrate({ version: 1, settings: { revision: sans } }, fresh()).settings.revision.lettres).toEqual(CHOIX_DEFAUT.lettres)
    const abime = migrate({ version: 1, settings: { revision: { minutes: 7, quoi: { ecrire: false, lire: false, ecouter: false, francais: false, grammaire: false }, ou: 3, lettres: { F: false, E: false, D: false, C: false, B: false, A: false } } } }, fresh()).settings.revision
    expect(abime).toEqual(CHOIX_DEFAUT)
  })
  it('une carte par mot : écrire et comprendre fusionnent en gardant la plus faible, sans rien perdre d’autre', () => {
    const carte = (stability: number, due: number, reps: number, last_review?: number) => ({ due, stability, difficulty: 5, scheduled_days: 3, learning_steps: 0, reps, lapses: reps - 1, state: 2, last_review })
    const s = migrate({ version: 1, cards: { 'e:vala': carte(20, 900, 3, 100), 'c:vala': carte(4, 500, 5, 200), 'c:ābrar': carte(8, 300, 1), 'g:x': carte(2, 50, 1) } }, fresh())
    expect(Object.keys(s.cards).sort()).toEqual(['g:x', 'm:vala', 'm:ābrar'])
    expect(s.cards['m:vala']).toMatchObject({ stability: 4, due: 500, reps: 5, lapses: 4, last_review: 200 })
    expect(s.cards['m:ābrar']).toMatchObject({ stability: 8, due: 300, last_review: undefined })
    // Relire la sauvegarde ne change plus rien
    expect(migrate(JSON.parse(JSON.stringify(s)), fresh()).cards).toEqual(s.cards)
  })
})

describe('parcours', () => {
  it('chaque leçon se fait du début à la fin, toutes les étapes existent', () => {
    for (const l of LECONS) {
      for (const silence of [true, false]) for (const e of etapes(l, silence)) expect(valable(l.id, e), `${l.id} ${e}`).toBe(true)
      expect(etapes(l, true).some((e) => e.startsWith('dictee'))).toBe(false)
      expect(prochaineLecon(getState())?.id).toBe(l.id)
      const b = finir(l.id)!
      expect(b.good).toBe(b.asked)
    }
    expect(prochaineLecon(getState())).toBeNull()
    expect(Object.keys(getState().appris)).toHaveLength(MOTS.length)
  })
  it('« Je ne peux pas écouter maintenant » enlève la dictée en cours et les suivantes, sans erreur', () => {
    const l = LECONS.find((x) => etapes(x, false).some((e) => e.startsWith('dictee')))!
    const ici = () => getState().cours!
    const type = () => lire(ici().etapes[ici().faites]).type
    commencer(l.id)
    while (type() !== 'dictee') avancer(estQuestion(type()) ? true : undefined)
    avancer(false) // dictée ratée : elle est reposée plus loin
    while (type() !== 'dictee') avancer(estQuestion(type()) ? true : undefined)
    const avant = ici()
    expect(avant.etapes.slice(avant.faites).filter((e) => e.startsWith('dictee'))).toHaveLength(1)
    const jour = getState().days[dayKey()]
    sansDictee()
    const c = ici()
    expect(c.faites).toBe(avant.faites)
    expect(c.etapes.slice(c.faites).some((e) => e.startsWith('dictee'))).toBe(false)
    expect(c.etapes.slice(0, c.faites)).toEqual(avant.etapes.slice(0, avant.faites))
    expect(getState().days[dayKey()]).toEqual(jour)
    while (ici().faites < ici().etapes.length) avancer(estQuestion(type()) ? true : undefined)
    expect(terminer()).toBeTruthy()
  })
  it('une erreur revient à la fin, trois fois au plus, puis la leçon finit quand même', () => {
    const b = finir(LECONS[3].id, () => false)!
    expect(b.good).toBe(0)
    expect(getState().lecons[LECONS[3].id]).toBeTruthy()
  })
  it('une erreur est reposée à la fin, avant la relecture, jusqu’à ce qu’elle soit juste', () => {
    commencer(LECONS[3].id)
    const debut = getState().cours!.etapes
    const q = debut.findIndex((e) => estQuestion(lire(e).type))
    for (let n = 0; n < q; n++) avancer()
    avancer(false)
    let c = getState().cours!
    expect(c.etapes.at(-1)).toBe('relire')
    expect(c.etapes.at(-2)).toBe(debut[q] + '!')
    // Ratée encore : elle revient encore, puis plus après REPRISES fois
    while (getState().cours!.faites < getState().cours!.etapes.length - 2) {
      const x = getState().cours!
      avancer(estQuestion(lire(x.etapes[x.faites]).type) ? true : undefined)
    }
    avancer(false)
    c = getState().cours!
    expect(c.etapes.at(-2)).toBe(debut[q] + '!!')
    expect(lire(c.etapes.at(-2)!).bis).toBe(2)
    expect(REPRISES).toBe(3)
    expect(c.asked).toBe(c.etapes.slice(0, c.faites).filter((e) => estQuestion(lire(e).type) && !lire(e).bis).length)
  })
  it('chaque leçon finit par une phrase à traduire en français', () => {
    for (const l of LECONS) expect(etapes(l).at(-2), l.id).toMatch(/^traduire\|/)
  })
  it('« je connais déjà » : une erreur renvoie à la leçon, sans la valider', () => {
    expect(finir(LECONS[0].id, () => false, true)).toBeNull()
    expect(getState().lecons).toEqual({})
    expect(finir(LECONS[0].id, () => true, true)).toBeTruthy()
    expect(getState().lecons[LECONS[0].id]).toBeTruthy()
  })
  it('une leçon quittée reprend au même endroit', () => {
    commencer(LECONS[0].id)
    avancer()
    avancer()
    commencer(LECONS[0].id)
    expect(getState().cours!.faites).toBe(2)
  })
  it('une leçon quittée peut aussi recommencer de zéro', () => {
    commencer(LECONS[0].id)
    avancer()
    avancer()
    commencer(LECONS[0].id, false, true)
    expect(getState().cours).toMatchObject({ lecon: LECONS[0].id, faites: 0, good: 0, asked: 0, test: false })
  })
  it('les leçons s’ouvrent dans l’ordre', () => {
    expect(ouverte(getState(), LECONS[0].id)).toBe(true)
    expect(ouverte(getState(), LECONS[1].id)).toBe(false)
    finir(LECONS[0].id)
    expect(ouverte(getState(), LECONS[1].id)).toBe(true)
  })
  it('refaire une leçon ne remet pas ses révisions à zéro', () => {
    finir(LECONS[0].id)
    const avant = getState().cards
    finir(LECONS[0].id)
    expect(getState().cards).toEqual(avant)
  })
})

describe('révisions', () => {
  it('rien le jour même, puis chaque mot une seule fois par jour', () => {
    finir(LECONS[0].id)
    expect(aRevoir(getState())).toHaveLength(0)
    for (let j = 1; j < 30; j++) {
      const t = Date.now() + j * JOUR
      const mots = aRevoir(getState(), t).filter((k) => k[0] !== 'g').map((k) => k.slice(2))
      expect(new Set(mots).size).toBe(mots.length)
      for (const k of aRevoir(getState(), t)) reviser(k, 'bien', t)
      expect(aRevoir(getState(), t)).toHaveLength(0)
    }
  })
  it('la limite du jour est respectée', () => {
    for (const l of LECONS) finir(l.id)
    setState((s) => ({ ...s, settings: { ...s.settings, limite: 30 } }))
    expect(aRevoir(getState(), Date.now() + 3 * JOUR).length).toBe(30)
  })
  it('toutes les cartes donnent une question, avec une réponse acceptée', () => {
    for (const l of LECONS) finir(l.id)
    for (const k of Object.keys(getState().cards))
      for (const h of [0, 0.5, 0.999]) {
        const q = question(k, getState(), () => h)
        if (q.type === 'comprendre') expect(new Set(q.choix).size).toBe(4)
        if (q.type === 'forme') expect(juger(modele(q.forme.reponse), q.forme.reponse).verdict).toBe('juste')
        if (q.type === 'phrase') expect(LECON_PAR_ID[q.lecon].phrases[q.i]).toBeTruthy()
      }
  })
  it('quatre sens différents, dont le bon', () => {
    for (const m of MOTS) {
      const c = choixSens(m.id)
      expect(c).toContain(m.fr)
      expect(new Set(c).size).toBe(4)
    }
  })
  it('le choix des révisions filtre les exercices et l’endroit', () => {
    for (const l of LECONS.slice(0, 14)) finir(l.id)
    const t = Date.now() + 40 * JOUR
    setState((s) => ({ ...s, settings: { ...s.settings, limite: 1000 } }))
    const s = getState()
    const seul = (q: keyof typeof CHOIX_DEFAUT.quoi, ou = 'tout') => ({ ou, quoi: { ecrire: false, lire: false, ecouter: false, francais: false, grammaire: false, [q]: true } })
    // Écrire : seulement des mots, toujours à écrire
    const ec = aRevoir(s, t, seul('ecrire'))
    expect(ec.length > 0 && ec.every((k) => k[0] === 'm')).toBe(true)
    for (const k of ec) expect(question(k, s, Math.random, seul('ecrire')).type).toBe('ecrire')
    // Traduire en français : mots et règles, toujours posés en français
    const fr = aRevoir(s, t, seul('francais'))
    expect(fr.some((k) => k[0] === 'm') && fr.some((k) => k[0] === 'g')).toBe(true)
    for (const k of fr) expect(['francais', 'inverse']).toContain(question(k, s, Math.random, seul('francais')).type)
    // Grammaire seule : des phrases et des formes, jamais en français
    for (const k of aRevoir(s, t, seul('grammaire'))) expect(['phrase', 'forme']).toContain(question(k, s, Math.random, seul('grammaire')).type)
    // Un volcan, une leçon
    const v2 = aRevoir(s, t, { ...CHOIX_DEFAUT, ou: 'volcan:2' })
    expect(v2.length).toBeGreaterThan(0)
    for (const k of v2) expect(LECON_PAR_ID[k[0] === 'g' ? k.slice(2) : MOTS.find((m) => m.id === k.slice(2))!.lecon].volcan).toBe(2)
    expect(aRevoir(s, t, { ...CHOIX_DEFAUT, ou: `lecon:${LECONS[0].id}` }).every((k) => k === `g:${LECONS[0].id}` || LECONS[0].mots.includes(k.slice(2)))).toBe(true)
    expect(entrainement(s, 15, Math.random, seul('ecrire', 'volcan:1')).every((k) => k[0] === 'm')).toBe(true)
    // Mode silencieux : l'écoute seule ne donne rien
    setState((x) => ({ ...x, settings: { ...x.settings, silent: true } }))
    expect(aRevoir(getState(), t, seul('ecouter'))).toEqual([])
  })
  it('sans choix, un mot tourne : écrire 2 fois sur 5, lire, écouter, traduire', () => {
    finir(LECONS[0].id)
    const k = `m:${LECONS[0].mots[0]}`
    const avec = (reps: number) => question(k, { ...getState(), cards: { ...getState().cards, [k]: { ...getState().cards[k], reps } } })
    expect([0, 1, 2, 3, 4].map((r) => { const q = avec(r); return q.type === 'comprendre' ? (q.oreille ? 'ecouter' : 'lire') : q.type })).toEqual(['ecrire', 'lire', 'ecouter', 'ecrire', 'francais'])
  })
  it('l’entraînement prend des cartes pas encore dues, et toutes avec « Tout »', () => {
    for (const l of LECONS.slice(0, 8)) finir(l.id)
    const avant = getState().cards
    expect(entrainement(getState())).toHaveLength(15)
    expect(entrainement(getState(), Infinity)).toHaveLength(Object.keys(avant).length)
    expect(getState().cards).toBe(avant)
  })
  it('les formes demandées ont toutes une réponse', () => {
    for (const l of LECONS) for (const f of formesLecon(l.id)) expect(f.famille || f.reponse, `${l.id} ${f.id}`).toBeTruthy()
  })
})

describe('notes de F à A', () => {
  const jour = (n: number) => Date.now() + n * JOUR
  it('une leçon finie donne E, une erreur dans la leçon F, « Je connais déjà » plus haut', () => {
    finir(LECONS[0].id)
    expect(lettre(getState(), `m:${LECONS[0].mots[0]}`)).toBe('E')
    expect(lettre(getState(), `g:${LECONS[0].id}`)).toBe('E')
    expect(lettreMot(getState(), LECONS[0].mots[0])).toBe('E')
    expect(lettreMot(getState(), LECONS[5].mots[0])).toBeNull()
    finir(LECONS[1].id, () => false)
    expect(lettre(getState(), `m:${LECONS[1].mots[0]}`)).toBe('F')
  })
  it('juste à chaque fois : la note monte de F à A', () => {
    finir(LECONS[0].id)
    const k = `m:${LECONS[0].mots[0]}`
    const vues: string[] = [lettre(getState(), k)!]
    let t = getState().cards[k].due
    for (let i = 0; i < 12; i++) {
      const r = reviser(k, 'bien', t)
      expect(LETTRES.indexOf(r.apres)).toBeGreaterThanOrEqual(LETTRES.indexOf(r.avant!))
      vues.push(r.apres)
      t = getState().cards[k].due
    }
    expect(vues.at(-1)).toBe('A')
    // Comme dans Anki, chaque réussite allonge beaucoup l'intervalle : E, D, B puis A en trois révisions (environ 50 jours)
    expect(vues[0]).toBe('E')
    expect(vues.indexOf('A')).toBeGreaterThanOrEqual(3)
    expect(vues.indexOf('A')).toBeLessThanOrEqual(5)
  })
  it('petite erreur : un cran de moins ; grosse erreur : au moins deux, et le mot revient plus tôt', () => {
    finir(LECONS[0].id)
    const k = `m:${LECONS[0].mots[0]}`
    const t = Date.now() + 40 * JOUR
    // Une carte à B (tient 40 jours), due aujourd'hui
    setState((s) => ({ ...s, cards: { ...s.cards, [k]: { ...s.cards[k], stability: 40, scheduled_days: 40, due: t, reps: 4, state: 2, last_review: t - 40 * JOUR } } }))
    const avant = getState().cards[k]
    const petite = reviser(k, 'petite', t)
    expect(petite).toEqual({ avant: 'B', apres: 'C' })
    expect(getState().cards[k].stability).toBeLessThan(SEUILS[4])
    expect(getState().cards[k].due).toBeLessThan(t + SEUILS[4] * JOUR)
    setState((s) => ({ ...s, cards: { ...s.cards, [k]: avant } }))
    const grosse = reviser(k, 'grosse', t)
    expect(grosse.avant).toBe('B')
    expect(LETTRES.indexOf(grosse.apres)).toBeLessThanOrEqual(LETTRES.indexOf('D'))
    // À F, une petite erreur garde F
    setState((s) => ({ ...s, cards: { ...s.cards, [k]: { ...avant, stability: 0.5 } } }))
    expect(reviser(k, 'petite', jour(1)).apres).toBe('F')
  })
  it('verdicts : juste, indice, accent ou une lettre, autre mot', () => {
    expect(resultat('juste', false)).toBe('bien')
    expect(resultat('juste', true)).toBe('aide')
    expect(resultat('accent', false)).toBe('petite')
    expect(resultat('presque', false)).toBe('petite')
    expect(resultat('faux', false)).toBe('grosse')
  })
  it('choisir des lettres : seulement ces notes, en révision comme en entraînement', () => {
    for (const l of LECONS.slice(0, 3)) finir(l.id)
    finir(LECONS[3].id, () => false)
    const s = getState()
    const seulF = { ...CHOIX_DEFAUT, lettres: { F: true, E: false, D: false, C: false, B: false, A: false } }
    const e = entrainement(s, Infinity, Math.random, seulF)
    expect(e.length).toBeGreaterThan(0)
    expect(e.every((k) => lettre(s, k) === 'F')).toBe(true)
    expect(aRevoir(s, jour(3), seulF).every((k) => lettre(s, k) === 'F')).toBe(true)
    expect(aRevoir(s, jour(3), { ...CHOIX_DEFAUT, lettres: { ...seulF.lettres, F: false, A: true } })).toEqual([])
  })
  it('l’entraînement fait bouger la note sans compter dans la limite du jour', () => {
    finir(LECONS[0].id)
    const k = `m:${LECONS[0].mots[0]}`
    reviser(k, 'grosse', Date.now(), false)
    expect(lettre(getState(), k)).toBe('F')
    expect(getState().days[dayKey()].revues).toBe(0)
  })
})

describe('série', () => {
  it('l’écran de série passe une fois par jour', () => {
    expect(serieAMontrer(getState())).toBeNull()
    finir(LECONS[0].id)
    expect(serieAMontrer(getState())).toBe(1)
    expect(streak(getState())).toBe(1)
    setState((s) => ({ ...s, serieVue: dayKey() }))
    expect(serieAMontrer(getState())).toBeNull()
  })
})

describe('sons', () => {
  it('l’éruption : la montagne gronde, puis l’explosion tombe à 1,2 s, comme à l’écran', () => {
    const [g] = calculerSon('eruption')
    const force = (de: number, a: number) => Math.sqrt(g.slice(de * 44100, a * 44100).reduce((t, x) => t + x * x, 0) / ((a - de) * 44100))
    expect(g.every((x) => Number.isFinite(x) && Math.abs(x) <= 0.43)).toBe(true)
    expect(force(0.8, 1.1)).toBeGreaterThan(force(0, 0.3))
    expect(force(1.2, 1.4)).toBeGreaterThan(2 * force(0.9, 1.15))
    expect(force(3.5, 4)).toBeGreaterThan(0.003)
  })

  it('chaque texte lu a son fichier', () => {
    for (const t of textesAudio()) {
      const f = `public/audio/${fichierAudio(t)}`
      expect(existsSync(f) && statSync(f).size > 1500, `${t} : lancer npm run voix`).toBe(true)
    }
  })
  it('mots, scènes, exemples et réponses sont dans la liste', () => {
    for (const m of MOTS) expect(aUnSon(m.id), m.id).toBe(true)
    for (const l of LECONS) {
      for (const r of l.scene) expect(aUnSon(r.hv), r.hv).toBe(true)
      for (const p of l.phrases) expect(aUnSon(modele(p.hv)), p.hv).toBe(true)
    }
  })
})

describe('calendrier des séries', () => {
  const jour = { reviews: 3, correct: 2, ms: 60000, newWords: 0, revues: 0 }
  const etat = (cles: string[]) => ({ ...fresh(), days: Object.fromEntries(cles.map((k) => [k, jour])) })
  // 21 décembre 2026 à midi, un lundi
  const t = new Date(2026, 11, 21, 12).getTime()

  it('compte le record, même à cheval sur deux mois, et les jours travaillés', () => {
    const s = etat(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-05', '2026-12-20', '2026-12-21'])
    expect(record(s)).toBe(3)
    expect(joursFaits(s)).toBe(6)
    expect(premierMois(s, t)).toEqual([2026, 10])
    expect(record(fresh())).toBe(0)
    expect(premierMois(fresh(), t)).toEqual([2026, 11])
    // un jour sans réponse ne compte pas
    expect(joursFaits({ ...s, days: { ...s.days, '2026-12-10': { ...jour, reviews: 0 } } })).toBe(6)
  })

  it('place les jours du lundi au dimanche et relie les jours faits de la même semaine', () => {
    const s = etat(['2026-12-20', '2026-12-21', '2026-12-22'])
    const c = moisCalendrier(s, 2026, 11, t)
    // le 1er décembre 2026 est un mardi : une case vide avant
    expect(c[0]).toBeNull()
    expect(c[1]?.jour).toBe(1)
    expect(c.filter(Boolean)).toHaveLength(31)
    const j = (n: number) => c.find((x) => x?.jour === n)!
    // dimanche 20 : pas relié au lundi 21, qui est sur la ligne d'après
    expect(j(20)).toMatchObject({ fait: true, lieAvant: false, lieApres: false })
    expect(j(21)).toMatchObject({ fait: true, aujourdhui: true, lieAvant: false, lieApres: true, futur: false })
    expect(j(22)).toMatchObject({ fait: true, lieAvant: true, futur: true })
    expect(j(19)).toMatchObject({ fait: false, lieApres: false })
  })
})
