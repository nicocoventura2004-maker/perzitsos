// Le strict nécessaire de Node pour les tests (pas besoin de tout @types/node)
declare module 'node:fs' {
  export function existsSync(p: string): boolean
  export function statSync(p: string): { size: number }
}
