// Charge un module TypeScript de l'app depuis un script Node.
import { createServer } from 'vite'
export async function charger(chemin) {
  const s = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' })
  try { return await s.ssrLoadModule(chemin) } finally { await s.close() }
}
