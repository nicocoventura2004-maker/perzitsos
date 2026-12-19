// Contrôle avant publication, dans un vrai Chrome sans fenêtre, à la taille d'un iPhone :
//   1. l'app s'installe et garde tous ses sons, que le navigateur sait lire ;
//   2. une nouvelle version remplace l'ancienne sans toucher à la progression ;
//   3. serveur éteint, l'app s'ouvre et une leçon commence ;
//   4. aucun onglet ne déborde à 320 et 375 px.
// Usage : npm run verif (Chrome ailleurs que d'habitude : variable CHROME ; captures : variable PHOTOS)
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = '/perzitsos/'
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((c) => c && existsSync(c))
if (!CHROME) throw new Error('Chrome introuvable : indiquer son chemin dans la variable CHROME')

const tmp = mkdtempSync(join(tmpdir(), 'perzitsos-'))
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
let echecs = 0
function controle(nom, ok, detail = '') {
  if (!ok) echecs++
  console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom}${detail === '' ? '' : ` (${detail})`}`)
}

// Deux versions qui ne diffèrent que par leur numéro (Vite refuse deux constructions à la fois)
const construire = (nom) =>
  new Promise((ok, ko) => {
    const p = spawn(process.execPath, [join(racine, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', join(tmp, nom), '--emptyOutDir'], {
      cwd: racine,
      env: { ...process.env, BASE_PATH: BASE, GITHUB_SHA: nom },
      stdio: ['ignore', 'ignore', 'inherit'],
    })
    p.on('error', ko)
    p.on('exit', (c) => (c ? ko(new Error(`construction de ${nom} ratée`)) : ok()))
  })
await construire('avant00')
await construire('apres00')

const TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', png: 'image/png', mp3: 'audio/mpeg', woff2: 'font/woff2', webmanifest: 'application/manifest+json' }
let dossier = join(tmp, 'avant00')
const serveur = http.createServer((q, r) => {
  let f = decodeURIComponent(q.url.split('?')[0])
  if (!f.startsWith(BASE)) return r.writeHead(404).end()
  f = f.slice(BASE.length) || 'index.html'
  const p = join(dossier, f)
  if (!existsSync(p)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] ?? 'application/octet-stream', 'cache-control': 'no-cache' }).end(readFileSync(p))
})
await new Promise((r) => serveur.listen(0, '127.0.0.1', r))
const URL_APP = `http://localhost:${serveur.address().port}${BASE}`
const script = (d) => readFileSync(join(tmp, d, 'index.html'), 'utf8').match(/assets\/index-[\w-]+\.js/)[0]

const profil = join(tmp, 'profil')
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
const chromeFini = new Promise((r) => chrome.on('exit', r))
let ws
try {
  // Chrome écrit son port dans un fichier quand il est prêt
  const ficPort = join(profil, 'DevToolsActivePort')
  let page
  for (const t = Date.now(); !page && Date.now() - t < 20_000; await pause(50)) {
    const port = existsSync(ficPort) && readFileSync(ficPort, 'utf8').split('\n')[0]
    if (port) page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page'), () => null)
  }
  if (!page) throw new Error('Chrome ne répond pas')
  ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let n = 0
  const attente = {}
  const erreurs = []
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id) {
      attente[m.id]?.(m)
      delete attente[m.id]
    } else if (m.method === 'Runtime.exceptionThrown') erreurs.push(m.params.exceptionDetails.exception?.description?.slice(0, 200))
  }
  const envoyer = (method, params = {}) => new Promise((r) => ((attente[++n] = r), ws.send(JSON.stringify({ id: n, method, params }))))
  const js = async (expression) => {
    const { result } = await envoyer('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description)
    return result.result.value
  }
  const jusqua = async (expression, ms = 20_000) => {
    for (const t = Date.now(); Date.now() - t < ms; await pause(50)) if (await js(expression).catch(() => false)) return true
    return false
  }
  const taille = (width, height) => envoyer('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true })
  // La marque disparaît quand la nouvelle page remplace l'ancienne
  const ouvrir = async (suite = '') => {
    await js('window.__ancienne = true').catch(() => {})
    await envoyer('Page.navigate', { url: URL_APP + suite })
    return jusqua(`!window.__ancienne && !!document.querySelector('.onglets')`)
  }
  const photo = async (nom) => {
    if (process.env.PHOTOS) writeFileSync(join(process.env.PHOTOS, `${nom}.png`), Buffer.from((await envoyer('Page.captureScreenshot')).result.data, 'base64'))
  }
  await envoyer('Page.enable')
  await envoyer('Runtime.enable')
  await taille(375, 667)

  // 1. Installation et sons
  controle('app ouverte', await ouvrir())
  controle('module hors ligne actif', await jusqua('navigator.serviceWorker.getRegistration().then((r) => !!r?.active && !!navigator.serviceWorker.controller)'))
  const voulus = readdirSync(join(tmp, 'avant00', 'audio')).length
  const nbSons = `caches.open('perzitsos-audio').then((c) => c.keys()).then((l) => l.length)`
  await jusqua(`${nbSons}.then((x) => x === ${voulus})`, 60_000)
  const gardes = await js(nbSons)
  controle('sons gardés sur le téléphone', gardes === voulus, `${gardes} sur ${voulus}`)
  const illisibles = await js(`(async () => {
    const c = await caches.open('perzitsos-audio'); const ctx = new OfflineAudioContext(1, 1, 24000); const rates = []
    for (const k of await c.keys()) { try { const b = await ctx.decodeAudioData(await (await c.match(k)).arrayBuffer()); if (b.duration < 0.2) rates.push(k.url) } catch { rates.push(k.url) } }
    return rates })()`)
  controle('tous les sons sont lisibles', illisibles.length === 0, illisibles.slice(0, 3).join(' '))

  // 2. Mise à jour, avec une progression
  const carte = { due: Date.now() + 9e8, stability: 5, difficulty: 5, scheduled_days: 5, learning_steps: 0, reps: 3, lapses: 1, state: 2, last_review: Date.now() - 9e7 }
  const sauvegarde = {
    version: 1,
    cards: { 'e:vala': carte, 'c:vala': carte, 'g:premiers-sons': carte },
    appris: { vala: '2026-12-01' },
    days: { '2026-12-01': { reviews: 12, correct: 9, ms: 300000, newWords: 4, revues: 0 } },
    settings: { rate: 0.8, autoAudio: false, silent: false, limite: 30 },
    lecons: { 'premiers-sons': { at: Date.now() - 9e7, good: 8, total: 10 } },
    cours: null,
    serieVue: '2026-12-01',
  }
  await js(`localStorage.setItem('perzitsos:v1', ${JSON.stringify(JSON.stringify(sauvegarde))})`)
  dossier = join(tmp, 'apres00')
  await ouvrir()
  controle('mise à jour appliquée toute seule', await jusqua(`!!document.querySelector('script[src*="${script('apres00')}"]') && !!document.querySelector('.onglets')`))
  await jusqua('navigator.serviceWorker.getRegistration().then((r) => !!r?.active && !r.installing && !r.waiting && !!navigator.serviceWorker.controller)')
  const lue = JSON.parse(await js(`localStorage.getItem('perzitsos:v1')`))
  controle('progression gardée', JSON.stringify(lue) === JSON.stringify(sauvegarde))

  // 3. Serveur éteint pour de vrai
  serveur.closeAllConnections()
  await new Promise((r) => serveur.close(r))
  controle('sans réseau, l’app s’ouvre', await ouvrir())
  controle('sans réseau, l’adresse de l’icône s’ouvre', await ouvrir('?barre=2'))
  await js(`[...document.querySelectorAll('button')].find((b) => b.textContent === 'Commencer').click()`)
  await jusqua(`!!document.querySelector('.btn.principal')`)
  await js(`document.querySelector('.btn.principal').click()`)
  controle('sans réseau, une leçon commence', await jusqua(`!!document.querySelector('.etape')`))
  controle('police valyrienne chargée', await js(`document.fonts.ready.then(() => document.fonts.check('20px "Texturina Variable"', 'āȳ') || [...document.fonts].some((f) => /Texturina/.test(f.family) && f.status === 'loaded'))`))
  await photo('hors-ligne')

  // 4. Petits écrans
  await ouvrir()
  for (const l of [320, 375])
    for (let i = 0; i < 5; i++) {
      await taille(l, 568)
      await js(`document.querySelectorAll('.onglets button')[${i}].click()`)
      await jusqua(`document.querySelectorAll('.onglets button')[${i}].className === 'on' && innerWidth === ${l}`)
      const large = await js('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.documentElement.scrollWidth))))')
      controle(`onglet ${i + 1} à ${l} px`, large <= l, large > l ? `${large} px` : '')
    }
  controle('aucune erreur dans l’app', erreurs.length === 0, erreurs.join(' | '))
} finally {
  ws?.close()
  chrome.kill()
  serveur.closeAllConnections()
  if (serveur.listening) serveur.close()
  await chromeFini
  // Windows garde parfois un fichier du profil ouvert un instant
  try {
    rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  } catch {
    console.log(`À effacer à la main : ${tmp}`)
  }
}
console.log(echecs ? `${echecs} contrôle(s) en échec` : 'Tout est bon')
process.exitCode = echecs ? 1 : 0
