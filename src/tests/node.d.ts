// Le strict nécessaire de Node pour les tests (pas besoin de tout @types/node)
declare module 'node:fs' {
  export function readFileSync(p: string, e: 'utf8'): string
  export function existsSync(p: string): boolean
  export function statSync(p: string): { size: number }
}
declare module 'node:vm' {
  export function runInNewContext(code: string, context: Record<string, unknown>): unknown
}
