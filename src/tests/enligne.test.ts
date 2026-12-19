// Sauvegarde en ligne côté app (src/lib/enLigne.ts), avec un faux script Google
import { beforeEach, describe, expect, it, vi } from 'vitest'

let disk: Map<string, string>
let serveur: Map<string, string>
let envois: { action: string; code: string }[]
let reponse: ((corps: { action: string; code: string; donnees?: string }) => unknown) | null

async function boot(saved: Record<string, string> = {}) {
  disk = new Map(Object.entries(saved))
  serveur = new Map()
  envois = []
  reponse = null
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => disk.get(k) ?? null,
    setItem: (k: string, v: string) => void disk.set(k, v),
    removeItem: (k: string) => void disk.delete(k),
  })
  vi.stubGlobal('fetch', async (_url: string, init: { body: string }) => {
    const corps = JSON.parse(init.body) as { action: string; code: string; donnees?: string }
    envois.push({ action: corps.action, code: corps.code })
    let r: unknown
    if (reponse) r = reponse(corps)
    else if (corps.action === 'sauver') {
      serveur.set(corps.code, corps.donnees!)
      r = { ok: true, date: '2026-12-17T10:00:00.000Z' }
    } else if (corps.action === 'lire') {
      const d = serveur.get(corps.code)
      r = d ? { ok: true, date: '2026-12-17T10:00:00.000Z', donnees: d } : { ok: false, error: 'aucune sauvegarde pour ce code' }
    }
    return { json: async () => r }
  })
  vi.resetModules()
  vi.doMock('../config', () => ({ FEEDBACK_URL: 'https://script.test/exec' }))
  const store = await import('../lib/store')
  const enLigne = await import('../lib/enLigne')
  return { ...store, ...enLigne }
}

beforeEach(() => {
  vi.unstubAllGlobals()
})

describe('sauvegarde en ligne', () => {
  it('compresse et retrouve la progression à l’identique', async () => {
    const m = await boot()
    const json = JSON.stringify({ a: 'ȳ ū ñ « é »', n: Array.from({ length: 3000 }, (_, i) => ({ due: 1797515620200 + i, stability: i / 7 })) })
    const z = await m.emballer(json)
    expect(z[0]).toBe('z')
    expect(z.length).toBeLessThan(json.length / 3)
    expect(await m.deballer(z)).toBe(json)
    expect(await m.deballer('j{"x":1}')).toBe('{"x":1}')
  })

  it('donne un code lisible au téléphone, gardé d’une ouverture à l’autre', async () => {
    const m = await boot()
    m.setState((s) => ({ ...s, lecons: { a: { at: 1, good: 5, total: 6 } } }))
    await m.sauvegarderEnLigne()
    const garde = JSON.parse(disk.get('perzitsos:enligne')!).code as string
    expect(garde).toMatch(m.FORMAT_CODE)
    const m2 = await boot(Object.fromEntries(disk))
    await m2.sauvegarderEnLigne(true)
    expect(envois[0].code).toBe(garde)
    expect(m.normaliserCode(' abcd-2345 ')).toBe('ABCD2345')
    expect(m.codeLisible('ABCD2345')).toBe('ABCD 2345')
  })

  it('n’envoie que si la progression a changé', async () => {
    const m = await boot()
    m.setState((s) => ({ ...s, lecons: { a: { at: 1, good: 5, total: 6 } } }))
    expect(await m.sauvegarderEnLigne()).toBe(true)
    expect(await m.sauvegarderEnLigne()).toBe(true)
    expect(envois).toHaveLength(1)
    m.setState((s) => ({ ...s, serieVue: '2026-12-17' }))
    await m.sauvegarderEnLigne()
    expect(envois).toHaveLength(2)
  })

  it('dit quand le script n’est pas encore à jour, et réessaie la fois suivante', async () => {
    const m = await boot()
    m.setState((s) => ({ ...s, lecons: { a: { at: 1, good: 5, total: 6 } } }))
    reponse = () => ({ ok: false, error: 'action inconnue' })
    expect(await m.sauvegarderEnLigne()).toBe(false)
    expect(JSON.parse(disk.get('perzitsos:enligne')!).erreur).toBe('pas encore active sur le serveur')
    reponse = null
    expect(await m.sauvegarderEnLigne()).toBe(true)
    expect(JSON.parse(disk.get('perzitsos:enligne')!).erreur).toBe('')
  })

  it('récupère la progression d’un autre téléphone, après en avoir gardé une copie', async () => {
    // Ancien téléphone : une leçon faite
    const a = await boot()
    a.setState((s) => ({ ...s, appris: { vala: '2026-12-01', muña: '2026-12-01' }, lecons: { a: { at: 1, good: 5, total: 6 } } }))
    await a.sauvegarderEnLigne()
    const codeA = JSON.parse(disk.get('perzitsos:enligne')!).code as string
    const enLigneA = serveur

    // Nouveau téléphone, vide
    const b = await boot()
    serveur = enLigneA
    await expect(b.chercherSauvegarde('ABCD234')).rejects.toThrow(/format/)
    await expect(b.chercherSauvegarde('ZZZZ9999')).rejects.toThrow(/Aucune sauvegarde/)
    const avant = b.exportState()
    const t = await b.chercherSauvegarde(codeA.toLowerCase().slice(0, 4) + ' ' + codeA.slice(4))
    expect(t).toMatchObject({ mots: 2, lecons: 1 })
    expect(b.getState().lecons).toEqual({}) // chercher ne change rien
    b.appliquerSauvegarde(codeA, t)
    expect(b.getState().lecons.a.good).toBe(5)
    expect(disk.get('perzitsos:avant-recuperation')).toBe(avant)
    // Le nouveau téléphone continue sous le même code, sans renvoyer la même progression
    expect(JSON.parse(disk.get('perzitsos:enligne')!).code).toBe(codeA)
    const n = envois.length
    await b.sauvegarderEnLigne()
    expect(envois).toHaveLength(n)
  })

  it('n’envoie jamais une progression vide, et une remise à zéro garde l’ancienne copie', async () => {
    const m = await boot()
    expect(await m.sauvegarderEnLigne(true)).toBe(false)
    expect(envois).toHaveLength(0)
    const f = { at: 1, good: 5, total: 6 }
    m.setState((s) => ({ ...s, lecons: { a: f, b: f } }))
    await m.sauvegarderEnLigne()
    const avant = JSON.parse(disk.get('perzitsos:enligne')!).code as string
    m.resetState()
    expect(await m.sauvegarderEnLigne()).toBe(false)
    m.setState((s) => ({ ...s, lecons: { a: f } }))
    await m.sauvegarderEnLigne()
    const apres = JSON.parse(disk.get('perzitsos:enligne')!)
    expect(apres.code).not.toBe(avant)
    expect(apres.ancien).toBe(avant)
    expect((await m.chercherSauvegarde(avant)).lecons).toBe(2)
    expect((await m.chercherSauvegarde(apres.code)).lecons).toBe(1)
  })
})
