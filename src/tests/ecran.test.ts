import { describe, expect, it } from 'vitest'
import { pageTropCourte } from '../lib/ecran'

const iphone = { installee: true, ecran: 874, largeur: 402, hauteur: 812, haut: 62 }

describe('page trop courte au lancement sur iPhone', () => {
  it('reconnaît le bug : il manque la hauteur de la zone de l’heure', () => {
    expect(pageTropCourte(iphone)).toBe(true)
  })
  it('laisse la marge du bas quand tout est normal', () => {
    expect(pageTropCourte({ ...iphone, hauteur: 874 })).toBe(false)
    expect(pageTropCourte({ ...iphone, haut: 0 })).toBe(false)
    expect(pageTropCourte({ ...iphone, installee: false })).toBe(false)
  })
  it('ne confond pas avec le clavier ou le téléphone couché', () => {
    expect(pageTropCourte({ ...iphone, hauteur: 500 })).toBe(false)
    expect(pageTropCourte({ ...iphone, largeur: 874, hauteur: 340 })).toBe(false)
  })
})
