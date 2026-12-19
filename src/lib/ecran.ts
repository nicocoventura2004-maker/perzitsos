// Bug d'iOS (bugs.webkit.org 313800 et 254868) : ouverte depuis l'écran d'accueil, l'app reçoit parfois une page trop courte,
// amputée de la hauteur de la zone de l'heure. La bande qui manque, en bas, ne peut pas être dessinée : y pousser la barre la couperait.
// Elle tient déjà lieu de marge sous la barre : la marge du bas (--bas) ne doit pas s'y ajouter.
export type Mesures = { installee: boolean; ecran: number; largeur: number; hauteur: number; haut: number }

export function pageTropCourte({ installee, ecran, largeur, hauteur, haut }: Mesures): boolean {
  if (!installee || haut < 20 || largeur > hauteur) return false
  return Math.abs(ecran - hauteur - haut) <= 3
}

function mesurer(): Mesures {
  const sonde = document.createElement('div')
  sonde.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'
  document.body.append(sonde)
  const haut = parseFloat(getComputedStyle(sonde).paddingTop) || 0
  sonde.remove()
  const installee = (navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches
  return { installee, ecran: screen.height, largeur: window.innerWidth, hauteur: window.innerHeight, haut }
}

// iOS corrige parfois la taille en cours de route : on remesure à chaque changement et à chaque retour dans l'app
export function surveillerEcran() {
  const maj = () => document.documentElement.classList.toggle('page-courte', pageTropCourte(mesurer()))
  maj()
  window.addEventListener('resize', maj)
  window.addEventListener('pageshow', maj)
  window.visualViewport?.addEventListener('resize', maj)
  document.addEventListener('visibilitychange', maj)
}
