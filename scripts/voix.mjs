// Fabrique les sons qui manquent dans public/audio, avec la voix B validée. Usage : npm run voix
// « npm run voix -- reprendre » : refait avec plus de passes les sons dont le rythme s'écarte trop de la cible.
// La clé Azure est lue hors du projet (voir ../voix/azure.mjs), jamais copiée ici.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'
import { charger } from './textes.mjs'
const ICI = path.dirname(fileURLToPath(import.meta.url))
const VOIX = new URL('../../voix/', import.meta.url)
const { naturel } = await import(new URL('naturel.mjs', VOIX))
const { ecrirePCM, wav } = await import(new URL('son.mjs', VOIX))
const mod = JSON.parse(readFileSync(new URL('rythme.json', VOIX)))
const { textesAudio, fichierAudio } = await charger('/src/lib/audio.ts')
const DEST = path.join(ICI, '../public/audio')
mkdirSync(DEST, { recursive: true })
const reprendre = process.argv[2] === 'reprendre'
const essai = Number(process.argv[2]) || Infinity
const SEUIL = 0.08
// « X et » : l'accent passe sur la voyelle finale allongée
const ACCENT_FINAL = ['ābrā', 'riñā', 'muñā']

// Coupe les blancs du début et de la fin, et met tous les sons au même volume
function nor(x) {
  let m = 0
  for (const v of x) m = Math.max(m, Math.abs(v))
  let a = 0, b = x.length - 1
  while (Math.abs(x[a]) < m * 0.03) a++
  while (Math.abs(x[b]) < m * 0.03) b--
  let e = 0, c = 0
  const y = x.slice(Math.max(0, a - 1200), b + 2400)
  for (const v of y) if (Math.abs(v) > m * 0.05) { e += v * v; c++ }
  const g = Math.min(0.95 / m, 0.13 / Math.sqrt(e / c))
  return y.map((v) => v * g)
}

const manque = textesAudio().filter((t) => reprendre || !existsSync(path.join(DEST, fichierAudio(t)))).slice(0, essai)
console.log(manque.length, 'sons à faire')
const tmp = path.join(os.tmpdir(), 'perzitsos-voix')
mkdirSync(tmp, { recursive: true })
const rates = [], ecarts = [], liste = []
let k = 0
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (k < manque.length) {
      const t = manque[k++]
      try {
        // Deux passes : mesuré, les suivantes n'apportent rien
        // (les demandes déjà faites à Azure sont gardées dans ../voix/w : les relire ne coûte rien)
        let r = await naturel(t, mod, { tours: 2, imp: ACCENT_FINAL })
        if (r.er > SEUIL) r = await naturel(t, mod, { tours: 6, imp: ACCENT_FINAL })
        else if (reprendre) continue
        const f = fichierAudio(t).replace('.mp3', '')
        writeFileSync(path.join(tmp, f + '.wav'), wav(ecrirePCM(nor(r.son))))
        liste.push(`${path.join(tmp, f + '.wav')}|${path.resolve(DEST, f + '.mp3')}`)
        ecarts.push([r.er, t])
        if (liste.length % 50 === 0) console.log(liste.length)
      } catch (e) {
        rates.push(`${t} : ${e.message}`)
      }
    }
  }),
)
if (liste.length) {
  const l = path.join(tmp, 'liste.txt')
  writeFileSync(l, '\ufeff' + liste.join('\r\n'))
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ICI, 'mp3.ps1'), l], { stdio: 'inherit' })
}
const voulus = new Set(textesAudio().map(fichierAudio))
for (const f of readdirSync(DEST)) if (!voulus.has(f)) rmSync(path.join(DEST, f))
ecarts.sort((a, b) => b[0] - a[0])
console.log('moins bons rythmes :', ecarts.slice(0, 8).map(([e, t]) => `${t} ${(e * 100).toFixed(0)} %`).join(' ; '))
console.log('ratés :', rates.length ? '\n' + rates.join('\n') : 'aucun')
