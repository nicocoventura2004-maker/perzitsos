// Les questions prêtes à l'emploi, communes aux leçons et aux révisions.
import { useState } from 'react'
import { Ecouter, IconeGenre, PhraseTouche } from '../components/ui'
import { GENRES, LECON_PAR_ID, MOT_PAR_ID, NOM_GENRE } from '../data/lecons'
import type { Forme } from '../lib/formes'
import { jugerMot, jugerPhrase } from '../lib/francais'
import { modele } from '../lib/juger'
import { melanger } from '../lib/srs'
import { Choix, Saisie, SaisieFr, type Fini } from './Exercices'

export function EcrireMot({ mot, onFini }: { mot: string; onFini: Fini }) {
  const m = MOT_PAR_ID[mot]
  return (
    <Saisie
      titre="Écris ce mot"
      consigne={<><p className="grand-fr">{m.fr}</p>{m.fiche.type === 'verbe' && <p className="doux">verbe, à l’infinitif</p>}</>}
      reponse={mot}
      mot={mot}
      onFini={onFini}
    />
  )
}

export function ComprendreMot({ mot, oreille, choix, pasEcoute, onFini }: { mot: string; oreille: boolean; choix: string[]; pasEcoute?: () => void; onFini: Fini }) {
  const m = MOT_PAR_ID[mot]
  return (
    <Choix
      titre={oreille ? 'Qu’est-ce que tu entends ?' : 'Que veut dire ce mot ?'}
      consigne={oreille ? <div className="dictee"><Ecouter texte={mot} grand /></div> : <p className="grand-hv hv">{mot} <Ecouter texte={mot} /></p>}
      son={mot}
      options={choix.map((c) => ({ id: c, vue: c }))}
      bon={m.fr}
      apres={<p className="retour-modele"><b className="hv">{mot}</b> : {m.fr}</p>}
      pasEcoute={oreille ? pasEcoute : undefined}
      onFini={onFini}
    />
  )
}

export function QuestionForme({ forme, onFini }: { forme: Forme; onFini: Fini }) {
  if (forme.famille)
    return (
      <Choix
        titre="Quel est son genre ?"
        consigne={<><p className="grand-hv hv">{forme.mot}</p><p className="doux">{forme.fr}</p></>}
        options={GENRES.map((g) => ({ id: g, vue: <span className="opt-genre"><IconeGenre genre={g} /> {NOM_GENRE[g]}</span> }))}
        bon={forme.famille}
        apres={<p className="retour-modele"><b className="hv">{forme.mot}</b> : genre {NOM_GENRE[forme.famille]}</p>}
        onFini={onFini}
      />
    )
  return (
    <Saisie
      titre="Mets à la bonne forme"
      consigne={<><p className="grand-hv hv">{forme.mot}</p><p className="doux">{forme.fr}</p><p className="demande">{forme.demande}</p></>}
      reponse={forme.reponse}
      onFini={onFini}
    />
  )
}

export function QuestionPhrase({ lecon, i, onFini }: { lecon: string; i: number; onFini: Fini }) {
  const p = LECON_PAR_ID[lecon].phrases[i]
  // « (adjectif après le nom) » : une précision, pas du texte à traduire
  const [, fr, note] = p.fr.match(/^(.*?)(?: \((.*)\))?$/) ?? []
  return <Saisie titre="Traduis en valyrien" consigne={<><p className="grand-fr phrase">{fr}</p>{note && <p className="doux">{note}</p>}</>} reponse={p.hv} indice onFini={onFini} />
}

export function QuestionChoix({ lecon, onFini }: { lecon: string; onFini: Fini }) {
  const { hv, bon, faux } = LECON_PAR_ID[lecon].choix
  const [options] = useState(() => melanger([bon, ...faux]))
  return (
    <Choix
      titre="Que veut dire cette phrase ?"
      consigne={<p className="grand-hv phrase"><PhraseTouche hv={hv} /> <Ecouter texte={hv} /></p>}
      son={hv}
      options={options.map((o) => ({ id: o, vue: o }))}
      bon={bon}
      apres={<p className="retour-modele">{bon}</p>}
      onFini={onFini}
    />
  )
}

export function Dictee({ lecon, i, pasEcoute, onFini }: { lecon: string; i: number; pasEcoute?: () => void; onFini: Fini }) {
  const r = LECON_PAR_ID[lecon].scene[i]
  return <Saisie titre="Écris ce que tu entends" consigne={null} son={r.hv} reponse={modele(r.hv)} pasEcoute={pasEcoute} onFini={onFini} />
}

export function TraduireMot({ mot, onFini }: { mot: string; onFini: Fini }) {
  return <SaisieFr titre="Traduis en français" consigne={<p className="grand-hv hv">{mot}</p>} son={mot} juger={(t) => jugerMot(t, mot)} signal={mot} onFini={onFini} />
}

export function TraduirePhrase({ lecon, i, onFini }: { lecon: string; i: number; onFini: Fini }) {
  const p = LECON_PAR_ID[lecon].phrases[i]
  const hv = modele(p.hv)
  return <SaisieFr titre="Traduis en français" consigne={<p className="grand-hv hv phrase">{hv}</p>} son={hv} juger={(t) => jugerPhrase(t, p.hv, [p.fr, ...p.aussi])} signal={hv} onFini={onFini} />
}
