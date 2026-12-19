// Bug d'iOS (bugs.webkit.org 313800, 317153) : ouverte depuis l'écran d'accueil, l'app reçoit une page amputée de la hauteur
// de la zone de l'heure. La place de cette page dépend du jour où l'icône a été ajoutée :
// - icône d'avant le 20 décembre 2026 (réglage « black-translucent ») : page collée en haut, bande vide et impossible à dessiner
//   en bas. Cette bande tient lieu de marge sous la barre : --bas ne doit pas s'y ajouter (classe page-courte).
// - icône ajoutée depuis (adresse avec ?barre=2) : page sous l'heure, jusqu'en bas. Rien à corriger, sauf si iOS annonce quand
//   même une marge en haut, déjà prise (classe page-sous-heure).
export type Mesures = { installee: boolean; nouvelle: boolean; ecran: number; largeur: number; hauteur: number; haut: number }
export type Correction = 'page-courte' | 'page-sous-heure'

export function correction({ installee, nouvelle, ecran, largeur, hauteur, haut }: Mesures): Correction | null {
  if (!installee || haut < 20 || largeur > hauteur) return null
  if (Math.abs(ecran - hauteur - haut) > 3) return null
  return nouvelle ? 'page-sous-heure' : 'page-courte'
}

function mesurer(nouvelle: boolean): Mesures {
  const sonde = document.createElement('div')
  sonde.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'
  document.body.append(sonde)
  const haut = parseFloat(getComputedStyle(sonde).paddingTop) || 0
  sonde.remove()
  const installee = (navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches
  return { installee, nouvelle, ecran: screen.height, largeur: window.innerWidth, hauteur: window.innerHeight, haut }
}

// iOS corrige parfois la taille en cours de route : on remesure à chaque changement et à chaque retour dans l'app
export function surveillerEcran() {
  const nouvelle = new URLSearchParams(location.search).has('barre')
  const maj = () => {
    const c = correction(mesurer(nouvelle))
    document.documentElement.classList.toggle('page-courte', c === 'page-courte')
    document.documentElement.classList.toggle('page-sous-heure', c === 'page-sous-heure')
  }
  maj()
  window.addEventListener('resize', maj)
  window.addEventListener('pageshow', maj)
  window.visualViewport?.addEventListener('resize', maj)
  document.addEventListener('visibilitychange', maj)
}
