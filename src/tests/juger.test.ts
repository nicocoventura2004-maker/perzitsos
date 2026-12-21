import { describe, expect, it } from 'vitest'
import { acceptees, doubler, indices, juger, modele, normaliser } from '../lib/juger'

describe('correction', () => {
  it('voyelle doublée et ponctuation', () => {
    expect(doubler('uu Aabra ryybagon')).toBe('ū Ābra rȳbagon')
    expect(normaliser('  Zaldriizes EEDRUS ! ')).toBe('zaldrīzes ēdrus')
  })
  it('ordre libre avant le verbe, mots facultatifs', () => {
    const b = '(Nyke) + zaldrīzī + urnen.'
    expect(modele(b)).toBe('Zaldrīzī urnen.')
    expect(acceptees(b).sort()).toEqual(['nyke zaldrīzī urnen', 'zaldrīzī nyke urnen', 'zaldrīzī urnen'].sort())
    expect(juger('nyke zaldriizii urnen', b).verdict).toBe('juste')
    expect(juger('urnen zaldrīzī', b).verdict).toBe('faux')
    expect(juger('urnen zaldrīzī', b).aide).toContain('verbe')
    expect(modele('[Nyke] + hobrī + sindin.')).toBe('Nyke hobrī sindin.')
  })
  it('accent oublié : ni juste ni faux', () => {
    const j = juger('zaldrizi urnen', '(Nyke) + zaldrīzī + urnen.')
    expect(j.verdict).toBe('accent')
    expect(j.detail.map((d) => d.etat)).toEqual(['accent', 'juste'])
    expect(juger('muna issa', 'Muña issa.').verdict).toBe('accent')
  })
  it('une lettre de travers : petite erreur, pas une autre forme', () => {
    for (const [tape, attendu] of [['vlaa', 'vala'], ['valla', 'vala'], ['zaldrīzī urnn', 'Zaldrīzī urnen.'], ['kēlla ipradis', 'Kēla ipradis.']]) {
      const j = juger(tape, attendu)
      expect(j.verdict, tape).toBe('presque')
      expect(j.aide, tape).toContain('Une lettre de travers')
    }
    // Deux lettres fausses, ou une autre forme du mot : grosse erreur
    expect(juger('vulo', 'vala').verdict).toBe('faux')
    expect(juger('vala ābra urnes', 'Vala + ābre + urnes.').verdict).toBe('faux')
  })
  it('mauvaise fin : dit laquelle', () => {
    const j = juger('vala ābra urnes', 'Vala + ābre + urnes.')
    expect(j.verdict).toBe('faux')
    expect(j.detail.map((d) => d.etat)).toEqual(['juste', 'faux', 'juste'])
    expect(j.aide).toContain('le sujet, au singulier')
    expect(j.aide).toContain('ābre')
  })
  it('deux formes du même verbe comptent pareil', () => {
    expect(juger('kēla ipradzi', 'Kēla ipradis.').verdict).toBe('juste')
    expect(juger('kipas', 'kipsa').verdict).toBe('juste')
  })
  it('autre réponse complète', () => {
    expect(juger('vala se ābra ēdrusi', 'Vala ābrā ēdrusi. // Vala se ābra ēdrusi.').verdict).toBe('juste')
    expect(juger('', 'Vala.').verdict).toBe('faux')
  })
  it('majuscules des noms propres', () => {
    expect(modele('(Nyke) Valyry iksan.')).toBe('Valyry iksan.')
    expect(juger('valyry iksa', '(Nyke) Valyry iksan.').detail[0].mot).toBe('Valyry')
  })
  it('indices : les mots de base', () => {
    expect(indices('Vala + ābre + urnes.').map((x) => x.mot)).toEqual(['ābra', 'urnegon', 'vala'])
    expect(indices('Vala ābrā ēdrusi.').map((x) => x.mot)).toEqual(['ābra', 'ēdrugon', 'vala'])
  })

  it('dit si un accent manque ou est en trop, et ce que veut dire un mot pris pour un autre', () => {
    expect(juger('valā', 'vala').aide).toContain('en trop')
    expect(juger('abra', 'ābra').aide).toContain('manque')
    expect(juger('rytsas', 'geros').aide).toBe('rytsas veut dire « bonjour ».')
  })
})
