// Contrôle du contenu : chaque forme valyrienne existe dans les tableaux, et aucune phrase n'utilise
// un mot ou une règle que la leçon n'a pas encore montrés.
import { describe, expect, it } from 'vitest'
import { FICHES, LECONS, MOTS, MOT_PAR_ID, sansMarque, variantes, VOLCANS, type Mot } from '../data/lecons'
import { acceptees, avecEt, modele, normaliser } from '../lib/juger'
import { formesLecon } from '../lib/formes'

const rang = (id: string) => LECONS.findIndex((l) => l.id === id)

/** Règles déjà vues à une leçon donnée : ce que les phrases ont le droit d'utiliser. */
function permises(m: Mot, r: number): string[] {
  const vu = (id: string) => r >= rang(id)
  const f = m.fiche
  const out = ['nom', 'pronom', 'mot', 'adjectif'].includes(f.type) ? [m.id] : []
  const p = f.temps?.Present
  if (p) {
    const quand = ['je', 'tu', 'il-dort', 'nous', 'vous', 'les-hommes']
    p.forEach((c, i) => vu(quand[i]) && out.push(...variantes(c)))
  }
  const noms = f.type === 'nom'
  const fin = (...x: string[]) => x.some((y) => m.id.endsWith(y))
  if (noms) {
    const [s, o] = f.cas!
    if (fin('a') ? vu('les-hommes') : fin('es', 'ys') ? vu('rois-et-dragons') : true) out.push(...variantes(s[1]))
    if (fin('a') ? vu('l-objet') : fin('es') ? vu('le-dragon') : fin('ys') ? vu('le-roi') : true) out.push(...variantes(o[0]))
    if (vu('voit-les-hommes')) out.push(...variantes(o[1]))
    if (vu('et-mais-ou')) out.push(avecEt(s[0]), avecEt(s[1]), avecEt(o[0]), avecEt(o[1]))
  }
  if (f.type === 'pronom' && vu('il-me-voit')) out.push(...f.cas![1])
  if (f.type === 'adjectif') {
    const familles = [vu('grand-loup'), vu('grand-dragon'), vu('grande-mer'), vu('grande-mer')]
    for (const t of [f.avant!, vu('adjectif-apres') ? f.apres! : []]) t.slice(0, 2).forEach((l) => l.forEach((c, k) => familles[k >> 1] && out.push(...variantes(c))))
  }
  return out
}

function connues(r: number): Set<string> {
  const ok = new Set<string>(r >= 1 ? ['issa'] : [])
  for (const l of LECONS.slice(0, r + 1)) for (const id of l.mots) for (const x of permises(MOT_PAR_ID[id], r)) if (x) ok.add(normaliser(x))
  // Deux noms sans tableau dans la source, mais avec leur pluriel dans le dictionnaire
  if (r >= rang('je-suis')) ok.add('dovaogēdi')
  return ok
}

describe('leçons', () => {
  it('trois volcans de douze leçons, toutes complètes', () => {
    expect(LECONS.length).toBe(36)
    expect(VOLCANS.length).toBe(14)
    for (const n of [1, 2, 3]) expect(LECONS.filter((l) => l.volcan === n).length).toBe(12)
    for (const l of LECONS) {
      expect(l.mots.length, l.id).toBeGreaterThanOrEqual(4)
      expect(l.scene.length, l.id).toBeGreaterThanOrEqual(4)
      expect(l.phrases.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.choix.faux.length, l.id).toBe(2)
      expect(new Set([l.choix.bon, ...l.choix.faux]).size, l.id).toBe(3)
      expect(l.contexte && l.regle && l.titre && l.apercu, l.id).toBeTruthy()
      expect(l.texte.filter((t) => t.genre === 'exemple').length, l.id).toBeGreaterThanOrEqual(2)
    }
  })
  it('identifiants uniques', () => {
    expect(new Set(LECONS.map((l) => l.id)).size).toBe(LECONS.length)
    expect(new Set(MOTS.map((m) => m.id)).size).toBe(MOTS.length)
  })
  it('chaque mot a sa fiche et sa prononciation', () => {
    for (const m of MOTS) expect(FICHES[m.id]?.ipa, m.id).toBeTruthy()
  })
  it('chaque mot valyrien est une forme des tableaux, déjà vue', () => {
    const faux: string[] = []
    for (const [r, l] of LECONS.entries()) {
      const ok = connues(r)
      const textes = [
        ...l.scene.map((x) => x.hv),
        ...l.phrases.flatMap((p) => acceptees(p.hv)),
        l.choix.hv,
        ...l.texte.filter((t) => t.genre === 'exemple').map((t) => sansMarque(t.a)),
      ]
      for (const t of textes) for (const w of normaliser(t).split(' ')) if (!ok.has(w)) faux.push(`${l.id} : ${w} (${t})`)
    }
    expect(faux).toEqual([])
  })
  it('chaque mot de la leçon sert dans la scène, une phrase, un exemple ou la question', () => {
    const oublis: string[] = []
    for (const [r, l] of LECONS.entries()) {
      const tout = new Set(normaliser([...l.scene.map((x) => x.hv), ...l.phrases.map((p) => modele(p.hv)), l.choix.hv, ...l.texte.filter((t) => t.genre === 'exemple').map((t) => sansMarque(t.a))].join(' ')).split(' '))
      for (const id of l.mots) if (!permises(MOT_PAR_ID[id], r).some((x) => tout.has(normaliser(x)))) oublis.push(`${l.id} : ${id}`)
    }
    // Vocabulaire vu sans phrase : à garder court
    console.log('mots sans phrase :', oublis.join(', '))
    expect(oublis.length).toBeLessThan(25)
  })
  it('chaque mot valyrien des tableaux de règles existe dans les tableaux des sources', () => {
    const toutes = new Set<string>()
    for (const [id, f] of Object.entries(FICHES))
      for (const x of [id, ...Object.values(f.temps ?? {}).flat(), ...(f.cas ?? []).flat(), ...(f.avant ?? []).flat(), ...(f.apres ?? []).flat()])
        for (const v of variantes(x)) toutes.add(normaliser(v))
    const faux: string[] = []
    for (const l of LECONS)
      for (const t of l.texte.filter((x) => x.genre === 'tableau'))
        for (const w of sansMarque(t.a).split(/[\s,]+/)) {
          const m = normaliser(w.replace(/[.?!]/g, ''))
          if (m.length < 3 || /^-|-$/.test(w) || !/\p{L}/u.test(m)) continue
          if (!toutes.has(m)) faux.push(`${l.id} : ${w}`)
        }
    expect(faux).toEqual([])
  })
  it('aucune forme n’a deux voyelles pareilles de suite', () => {
    const toutes = MOTS.flatMap((m) => [m.id, ...Object.values(m.fiche.temps ?? {}).flat(), ...(m.fiche.cas ?? []).flat(), ...(m.fiche.avant ?? []).flat()])
    expect(toutes.filter((x) => /aa|ee|ii|oo|uu|yy/i.test(x))).toEqual([])
  })
  it('textes français sans tiret cadratin', () => {
    const t = JSON.stringify(LECONS) + JSON.stringify(MOTS.map((m) => m.note))
    expect(t).not.toMatch(/[—–]/)
  })
})

describe('exercices de forme', () => {
  it('chaque leçon qui en a en propose au moins quatre, tous avec une réponse', () => {
    for (const l of LECONS) {
      const f = formesLecon(l.id)
      if (!l.formes.length) continue
      expect(f.length, l.id).toBeGreaterThanOrEqual(4)
      expect(new Set(f.map((x) => x.id)).size, l.id).toBe(f.length)
      for (const x of f) expect(x.reponse || x.famille, x.id).toBeTruthy()
    }
  })
  it('quelques réponses connues', () => {
    const r = Object.fromEntries(LECONS.flatMap((l) => formesLecon(l.id)).map((f) => [f.id, f.reponse]))
    expect(r['v2:ēdrugon']).toBe('ēdrus')
    expect(r['n10:zaldrīzes']).toBe('zaldrīzī')
    expect(r['n01:vala']).toBe('vali')
    expect(r['v0:sagon']).toBe('iksan')
    expect(r['p:ao']).toBe('avy')
    expect(r['n01:jaos']).toBe('jaohossa')
  })
})
