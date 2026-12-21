import { useEffect, useLayoutEffect, useState } from 'react'
import { FeedbackButton, FeedbackHost } from './components/Feedback'
import { Icon } from './components/icons'
import { setPage, useFeedbackOpen } from './lib/feedback'
import { serieAMontrer } from './lib/serie'
import { getState, requestPersistence } from './lib/store'
import { setUpdateBusy } from './lib/update'
import { Accueil } from './screens/Accueil'
import { SerieScreen } from './screens/Fin'
import { Lesson } from './screens/Lesson'
import { Lexique } from './screens/Lexique'
import { Progres } from './screens/Progres'
import { Reglages } from './screens/Reglages'
import { Calendrier } from './screens/Calendrier'
import { ChoixRevision } from './screens/ChoixRevision'
import { Revision } from './screens/Revision'
import { Volcans } from './screens/Volcans'

type Onglet = 'accueil' | 'volcans' | 'lexique' | 'progres' | 'reglages'
const ONGLETS: { id: Onglet; nom: string; icone: string }[] = [
  { id: 'accueil', nom: 'Aujourd’hui', icone: 'home' },
  { id: 'volcans', nom: 'Volcans', icone: 'mountain' },
  { id: 'lexique', nom: 'Lexique', icone: 'book' },
  { id: 'progres', nom: 'Progrès', icone: 'chart' },
  { id: 'reglages', nom: 'Réglages', icone: 'gear' },
]
type Vue = { type: 'lecon'; id: string } | { type: 'choix' } | { type: 'revision'; libre: boolean } | { type: 'serie'; n: number } | { type: 'calendrier' } | null

export default function App() {
  const [onglet, setOnglet] = useState<Onglet>('accueil')
  const [vue, setVue] = useState<Vue>(null)

  // Quitter une leçon ou une révision : l'écran de série passe une fois par jour
  const sortir = () => {
    const n = serieAMontrer(getState())
    setVue(n ? { type: 'serie', n } : null)
  }
  const lecon = (id: string) => {
    requestPersistence()
    setVue({ type: 'lecon', id })
  }

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [onglet, vue])
  useEffect(() => {
    if (!vue) setPage(ONGLETS.find((o) => o.id === onglet)!.nom)
  }, [onglet, vue])

  // Le clavier de l'iPhone cache le bas de la page : les exercices se calent sur la partie visible
  useEffect(() => {
    const v = window.visualViewport
    if (!v) return
    const maj = () => {
      const clavier = window.innerHeight - v.height > 120
      document.documentElement.style.setProperty('--vh', clavier ? `${v.height}px` : '100dvh')
      document.documentElement.classList.toggle('clavier', clavier)
      if (clavier) window.scrollTo(0, 0)
    }
    maj()
    v.addEventListener('resize', maj)
    return () => v.removeEventListener('resize', maj)
  }, [])

  // Pas de mise à jour au milieu d'une leçon ou d'un retour
  const retour = useFeedbackOpen()
  const occupe = !!vue || retour
  useEffect(() => {
    setUpdateBusy(occupe)
    return () => setUpdateBusy(false)
  }, [occupe])

  return (
    <>
      {vue?.type === 'lecon' ? (
        <Lesson key={vue.id} id={vue.id} onFermer={sortir} />
      ) : vue?.type === 'choix' ? (
        <ChoixRevision onGo={(libre) => setVue({ type: 'revision', libre })} onFermer={() => setVue(null)} />
      ) : vue?.type === 'revision' ? (
        <Revision libre={vue.libre} onFermer={sortir} />
      ) : vue?.type === 'calendrier' ? (
        <Calendrier onFermer={() => setVue(null)} />
      ) : vue?.type === 'serie' ? (
        <SerieScreen n={vue.n} onFermer={() => setVue(null)} />
      ) : (
        <div className="app">
          <FeedbackButton floating />
          <main className={onglet === 'volcans' ? 'contenu fixe' : 'contenu'}>
            {onglet === 'accueil' && <Accueil lecon={lecon} reviser={() => setVue({ type: 'choix' })} onglet={setOnglet} calendrier={() => setVue({ type: 'calendrier' })} />}
            {onglet === 'volcans' && <Volcans ouvrir={lecon} />}
            {onglet === 'lexique' && <Lexique ouvrir={lecon} />}
            {onglet === 'progres' && <Progres calendrier={() => setVue({ type: 'calendrier' })} />}
            {onglet === 'reglages' && <Reglages />}
          </main>
          <nav className="onglets">
            {ONGLETS.map((o) => (
              <button key={o.id} className={onglet === o.id ? 'on' : ''} aria-current={onglet === o.id ? 'page' : undefined} onClick={() => setOnglet(o.id)}>
                <Icon name={o.icone} size={23} /><span>{o.nom}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
      <FeedbackHost />
    </>
  )
}
