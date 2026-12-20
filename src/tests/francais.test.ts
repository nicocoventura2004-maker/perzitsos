import { describe, expect, it } from 'vitest'
import { LECONS, MOTS, MOT_PAR_ID } from '../data/lecons'
import { jugerMot, jugerPhrase, motsFr, reponsesMot, sansNote } from '../lib/francais'

const phrase = (fr: string) => {
  for (const l of LECONS) for (const p of l.phrases) if (p.fr.replace(/[\u00a0\u202f]/g, ' ') === fr) return p
  throw new Error('pas de phrase ' + fr)
}
const ok = (saisie: string, fr: string) => {
  const p = phrase(fr)
  return jugerPhrase(saisie, p.hv, [p.fr, ...p.aussi]).juste
}

describe('traduire en français', () => {
  it('chaque phrase et chaque mot acceptent leur propre réponse', () => {
    for (const l of LECONS) for (const p of l.phrases) for (const fr of [p.fr, ...p.aussi]) expect(jugerPhrase(sansNote(fr), p.hv, [p.fr, ...p.aussi]).juste, fr).toBe(true)
    for (const m of MOTS) for (const r of reponsesMot(m.id)) expect(jugerMot(r, m.id).juste, `${m.id} ${r}`).toBe(true)
  })
  it('souple sur les accents, la ponctuation, les articles, il ou elle, le masculin ou le féminin', () => {
    expect(ok('le pere meurt', 'Le père meurt.')).toBe(true)
    expect(ok('Un homme voit une femme', 'L’homme voit la femme.')).toBe(true)
    expect(ok('Il pleure', 'Elle pleure.')).toBe(true)
    expect(ok('je suis valyrienne', 'Je suis valyrien.')).toBe(true)
    expect(ok('je suis heureuse', 'Je suis heureux.')).toBe(true)
    expect(ok('Nous avons de nouveaux maisons', 'Nous avons de nouvelles maisons.')).toBe(true)
    expect(ok('tu as des oeufs', 'Tu as des œufs ?')).toBe(true)
    expect(ok('Je mange du bon pain', 'Je mange du bon pain. (adjectif après le nom)')).toBe(true)
    expect(ok('Je mange du bon pain.', 'Je mange du bon pain. (adjectif après le nom)')).toBe(true)
  })
  it('accepte les autres sens des mots de la phrase et les traductions écrites à côté', () => {
    expect(ok('La mer est verte', 'La mer est bleue.')).toBe(true)
    expect(ok('Le chasseur voit les cochons', 'Le chasseur voit les sangliers.')).toBe(true)
    expect(ok('Le chasseur voit le cochon', 'Le chasseur voit les sangliers.')).toBe(false)
    expect(ok('Le garçon écoute un loup', 'Le garçon entend un loup.')).toBe(true)
    expect(ok('Les amis viennent', 'Les amis arrivent.')).toBe(true)
    expect(ok('Le dragon dort aussi', 'Le dragon aussi dort.')).toBe(true)
  })
  it('une lettre de travers dans un mot long passe, en le disant', () => {
    const p = phrase('Les corbeaux regardent la reine.')
    const j = jugerPhrase('les corbeaux regadent la reine', p.hv, [p.fr])
    expect(j.juste).toBe(true)
    expect(j.frappe).toBeTruthy()
  })
  it('reste strict sur qui fait quoi, le nombre et la personne', () => {
    expect(ok('La femme voit l’homme', 'L’homme voit la femme.')).toBe(false)
    expect(ok('L’homme voit les femmes', 'L’homme voit la femme.')).toBe(false)
    expect(ok('Les hommes dorment', 'L’homme dort.')).toBe(false)
    expect(ok('Le loup dort', 'Les loups meurent.')).toBe(false)
    expect(ok('Je bois', 'Tu as un dragon ?')).toBe(false)
    expect(ok('Nous voyons la maison', 'Nous voyons les maisons.')).toBe(false)
    expect(ok('', 'Je bois.')).toBe(false)
  })
  it('un mot : chaque sens, avec ou sans la précision entre parenthèses', () => {
    const id = (fr: string) => MOTS.find((m) => m.fr === fr)!.id
    expect(jugerMot('enfant', id('fille, enfant')).juste).toBe(true)
    expect(jugerMot('Fille', id('fille, enfant')).juste).toBe(true)
    expect(jugerMot('monter', id('monter (un animal)')).juste).toBe(true)
    expect(jugerMot('chouette', id('hibou, chouette')).juste).toBe(true)
    expect(jugerMot('battre', id('se battre')).juste).toBe(true)
    expect(jugerMot('garçon', id('fille, enfant')).juste).toBe(false)
    expect(jugerMot('loups', id('loup')).juste).toBe(false)
    expect(MOT_PAR_ID[id('loup')]).toBeTruthy()
  })
  it('les mots simplifiés', () => {
    expect(motsFr('L’homme voit la femme.')).toEqual(['homm', 'voit', 'femm'])
    expect(sansNote('C’est un grand lac. (adjectif après le nom)')).toBe('C’est un grand lac.')
  })
})
