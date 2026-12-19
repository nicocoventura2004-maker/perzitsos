import { describe, expect, it } from 'vitest'
import { correction } from '../lib/ecran'

const iphone = { installee: true, nouvelle: false, ecran: 874, largeur: 402, hauteur: 812, haut: 62 }

describe('page trop courte au lancement sur iPhone', () => {
  it('ancienne icône : la marge du bas ne s’ajoute pas à la bande vide', () => {
    expect(correction(iphone)).toBe('page-courte')
  })
  it('nouvelle icône : garde la marge du bas, retire celle du haut si elle est comptée deux fois', () => {
    expect(correction({ ...iphone, nouvelle: true })).toBe('page-sous-heure')
    expect(correction({ ...iphone, nouvelle: true, haut: 0 })).toBe(null)
  })
  it('ne touche à rien quand tout est normal', () => {
    expect(correction({ ...iphone, hauteur: 874 })).toBe(null)
    expect(correction({ ...iphone, installee: false })).toBe(null)
  })
  it('ne confond pas avec le clavier ou le téléphone couché', () => {
    expect(correction({ ...iphone, hauteur: 500 })).toBe(null)
    expect(correction({ ...iphone, largeur: 874, hauteur: 340 })).toBe(null)
  })
})
