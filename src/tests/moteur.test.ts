// Moteur : sauvegarde, parcours d'une leçon, révisions, sons.
import { beforeEach, describe, expect, it } from 'vitest'
import { existsSync, statSync } from 'node:fs'
import { LECONS, LECON_PAR_ID, MOTS } from '../data/lecons'
import { calculerSon } from '../lib/sons'
import { aUnSon, fichierAudio, textesAudio } from '../lib/audio'
import { formesLecon } from '../lib/formes'
import { juger, modele } from '../lib/juger'
import { migrate } from '../lib/migrate'
import { avancer, commencer, estQuestion, etapes, lire, terminer, valable } from '../lib/parcours'
import { serieAMontrer } from '../lib/serie'
import { aRevoir, choixSens, entrainement, ouverte, prochaineLecon, question, Rating, reviser } from '../lib/srs'
import { dayKey, exportState, fresh, getState, importState, resetState, setState, streak } from '../lib/store'

const JOUR = 86400_000
function finir(id: string, juste: (e: string) => boolean = () => true, test = false) {
  commencer(id, test)
  for (let n = 0; n < 60; n++) {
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
    expect(s.cards['c:vala'].due).toBe(5)
    expect(s.appris.vala).toBe('2026-12-19')
    expect(s.settings).toEqual({ ...fresh().settings, limite: 30 })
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
  it('une erreur revient une fois, puis la leçon finit quand même', () => {
    const b = finir(LECONS[3].id, () => false)!
    expect(b.good).toBe(0)
    expect(getState().lecons[LECONS[3].id]).toBeTruthy()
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
      for (const k of aRevoir(getState(), t)) reviser(k, Rating.Good, t)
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
  it('l’entraînement libre prend quinze cartes sans toucher au calendrier', () => {
    for (const l of LECONS.slice(0, 8)) finir(l.id)
    const avant = getState().cards
    expect(entrainement(getState())).toHaveLength(15)
    expect(getState().cards).toBe(avant)
  })
  it('les formes demandées ont toutes une réponse', () => {
    for (const l of LECONS) for (const f of formesLecon(l.id)) expect(f.famille || f.reponse, `${l.id} ${f.id}`).toBeTruthy()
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
