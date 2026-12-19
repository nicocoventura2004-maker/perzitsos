// Sauvegardes en ligne dans le script Google (apps-script/Code.gs), avec un faux tableau
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'

function gas() {
  const onglets = new Map<string, unknown[][]>()
  const props = new Map<string, string>()
  const onglet = (cases: unknown[][]) => ({
    // Comme Google Sheets : l'apostrophe du début force le texte, et « = » sans elle serait une formule
    appendRow: (r: unknown[]) => cases.push(r.map((x) => (typeof x !== 'string' ? x : x[0] === "'" ? x.slice(1) : x[0] === '=' ? '#FORMULE' : x))),
    setFrozenRows: () => {},
    getLastRow: () => cases.length,
    getLastColumn: () => Math.max(0, ...cases.map((l) => l.length)),
    getRange: (r: number, c: number, nr: number, nc: number) => ({
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cases[r - 1 + i]?.[c - 1 + j] ?? '')),
      setValues: (v: unknown[][]) =>
        v.forEach((l, i) => {
          const ligne = (cases[r - 1 + i] ??= [])
          // Comme Google Sheets : un texte qui ressemble à un nombre devient un nombre, à une date une date
          l.forEach((x, j) => (ligne[c - 1 + j] = typeof x === 'string' && /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : typeof x === 'string' && /^\d{4}-\d\d-\d\dT/.test(x) ? new Date(x) : x))
        }),
      clearContent: () => {
        for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (cases[r - 1 + i]) cases[r - 1 + i][c - 1 + j] = ''
      },
    }),
  })
  const courriels: { sujet: string; corps: string }[] = []
  const ctx = {
    MailApp: { sendEmail: (_a: string, sujet: string, corps: string) => courriels.push({ sujet, corps }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'moi' }) },
    JSON,
    Date,
    String,
    Number,
    Array,
    Object,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (n: string) => (onglets.has(n) ? onglet(onglets.get(n)!) : null),
        insertSheet: (n: string) => (onglets.set(n, []), onglet(onglets.get(n)!)),
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (k: string) => props.get(k) ?? null, setProperty: (k: string, v: string) => props.set(k, v) }),
    },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (s: string) => ({
        text: s,
        setMimeType() {
          return this
        },
      }),
    },
  } as Record<string, unknown>
  runInNewContext(readFileSync('apps-script/Code.gs', 'utf8'), ctx)
  const post = (data: unknown) => JSON.parse((ctx.doPost as (e: unknown) => { text: string })({ postData: { contents: JSON.stringify(data) } }).text)
  return { post, onglets, courriels, props }
}

describe('sauvegardes en ligne (apps-script/Code.gs)', () => {
  it('garde une sauvegarde par code et la rend telle quelle, même longue ou piégeuse', () => {
    const g = gas()
    // Plus longue que deux cellules, avec des morceaux qui ressemblent à un nombre, une formule, des espaces
    const longue = '=1+1 ' + 'a'.repeat(39995) + '12345' + ' '.repeat(39999) + '-7' + '2026-12-17T10:00:00Z'
    expect(g.post({ action: 'sauver', code: 'ABCD2345', donnees: longue }).ok).toBe(true)
    expect(g.post({ action: 'sauver', code: 'ZZZZ9999', donnees: 'autre' }).ok).toBe(true)
    const lu = g.post({ action: 'lire', code: 'ABCD2345' })
    expect(lu.ok).toBe(true)
    expect(lu.donnees).toBe(longue)
    expect(lu.date).toMatch(/^\d{4}-\d\d-\d\dT/)
    // Une sauvegarde plus courte remplace la précédente, sans garder de vieux morceaux
    g.post({ action: 'sauver', code: 'ABCD2345', donnees: '42' })
    expect(g.post({ action: 'lire', code: 'ABCD2345' }).donnees).toBe('42')
    expect(g.post({ action: 'lire', code: 'ZZZZ9999' }).donnees).toBe('autre')
    expect(g.onglets.get('Sauvegardes')).toHaveLength(3) // en-tête + 2 téléphones
  })

  it('refuse les codes invalides et dit quand il n’y a rien', () => {
    const g = gas()
    expect(g.post({ action: 'sauver', code: 'abcd2345', donnees: 'x' })).toEqual({ ok: false, error: 'code invalide' })
    expect(g.post({ action: 'sauver', code: 'ABCD234O', donnees: 'x' }).ok).toBe(false)
    expect(g.post({ action: 'sauver', code: 'ABCD2345', donnees: '' }).ok).toBe(false)
    expect(g.post({ action: 'lire', code: 'ABCD2345' })).toEqual({ ok: false, error: 'aucune sauvegarde pour ce code' })
  })

  it('accepte une grosse sauvegarde mais pas un gros envoi de feedbacks', () => {
    const g = gas()
    expect(g.post({ action: 'sauver', code: 'ABCD2345', donnees: 'a'.repeat(900000) }).ok).toBe(true)
    expect(g.post({ action: 'add', items: [{ id: 'aaaaaaaa', type: 'bug', text: 'b'.repeat(300000) }] })).toEqual({ ok: false, error: 'envoi trop gros' })
  })

  it('détecte une sauvegarde abîmée à la main', () => {
    const g = gas()
    g.post({ action: 'sauver', code: 'ABCD2345', donnees: 'abcdef' })
    g.onglets.get('Sauvegardes')![1][3] = 'xabcx'
    expect(g.post({ action: 'lire', code: 'ABCD2345' })).toEqual({ ok: false, error: 'sauvegarde abîmée' })
  })
})

describe('feedbacks (apps-script/Code.gs)', () => {
  const item = (id: string, text: string, type = 'valyrien') => ({ id, type, text, createdAt: '2026-12-19T10:00:00.000Z', context: { where: { page: 'Leçon', word: 'vala', exercise: 'écrire' } } })

  it('range un feedback une seule fois, et un texte qui ressemble à une formule reste du texte', () => {
    const g = gas()
    const envoi = { action: 'add', items: [item('feedback-1', '=IMPORTXML("x")'), item('feedback-2', 'ok'), item('=formule()', 'x'), item('feedback-3', 'x', 'chinois')] }
    expect(g.post(envoi)).toEqual({ ok: true, ajoutes: 2 })
    expect(g.post(envoi)).toEqual({ ok: true, ajoutes: 0 })
    const l = g.onglets.get('Feedbacks')!
    expect(l).toHaveLength(3)
    expect(l[1].slice(0, 8)).toEqual(['feedback-1', '2026-12-19T10:00:00.000Z', 'Valyrien faux', 'Leçon', 'vala', 'écrire', '=IMPORTXML("x")', 'nouveau'])
  })

  it('envoie un rapport avec les feedbacks à traiter seulement, cinq fois par jour au plus', () => {
    const g = gas()
    expect(g.post({ action: 'report' })).toEqual({ ok: true, envoyes: 0 })
    g.post({ action: 'add', items: [item('feedback-1', 'fini'), item('feedback-2', 'à voir')] })
    g.onglets.get('Feedbacks')![1][7] = 'Corrigé'
    expect(g.post({ action: 'report' })).toEqual({ ok: true, envoyes: 1 })
    expect(g.courriels[0].sujet).toBe('Perzītsos : 1 feedback(s) à traiter')
    expect(g.courriels[0].corps).toContain('à voir')
    expect(g.courriels[0].corps).not.toContain('fini')
    for (let i = 0; i < 4; i++) expect(g.post({ action: 'report' }).ok).toBe(true)
    expect(g.post({ action: 'report' }).ok).toBe(false)
    // Le compteur repart le lendemain
    g.props.set('rapports', '2000-01-01 5')
    expect(g.post({ action: 'report' }).ok).toBe(true)
  })
})
