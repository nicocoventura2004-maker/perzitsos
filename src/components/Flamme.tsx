// Flamme de la série, qui bouge doucement ; éteinte, elle est grise.
export function Flamme({ taille = 26, eteinte = false }: { taille?: number; eteinte?: boolean }) {
  return (
    <svg className={eteinte ? 'flamme eteinte' : 'flamme'} width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <path className="fl-1" d="M12 22c4.4 0 7.5-2.9 7.5-7 0-3.6-2.4-5.8-3.9-7.8-.5 1.7-1.5 2.9-2.5 3.4.3-3.5-1.3-6.8-4.3-9 .2 3.2-1.7 5.6-3.3 7.7C4.4 11 3.9 12.8 4 15c.2 4.1 3.6 7 8 7z" />
      <path className="fl-2" d="M12 21c2.6 0 4.4-1.7 4.4-4.1 0-2.1-1.5-3.4-2.4-4.7-.6 1.2-1.4 1.7-2.2 1.8 0-1.6-.6-2.8-1.6-3.8 0 1.900-2.600 3.600-2.600 6.700 0 2.400 1.800 4.100 4.400 4.100z" />
    </svg>
  )
}
