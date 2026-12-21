// Une leçon : aperçu, scène, mots, règle, exercices, scène relue, puis la fête.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Dragon } from '../components/Dragon'
import { Icon } from '../components/icons'
import { SilentButton } from '../components/SilentButton'
import { Barre, Ecouter, IconeGenre, PhraseTouche, Riche } from '../components/ui'
import { FeedbackButton } from '../components/Feedback'
import { LECON_PAR_ID, MOT_PAR_ID, sansMarque, type Lecon } from '../data/lecons'
import { Reprise, type Fini } from '../exercises/Exercices'
import { Dictee, EcrireMot, QuestionChoix, QuestionForme, QuestionPhrase, TraduirePhrase } from '../exercises/Questions'
import { logAction, setPage, setWhere } from '../lib/feedback'
import { preparerSons } from '../lib/fete'
import { formesLecon } from '../lib/formes'
import { avancer, commencer, lire, REPRISES, sansDictee, terminer } from '../lib/parcours'
import { autoSpeak, speakAll, stopSpeaking } from '../lib/speech'
import { useAppState } from '../lib/store'
import { Fin } from './Fin'

/** Nature d'un mot, avec sa famille : « nom, famille soleil ». */
export function Nature({ mot, famille = true }: { mot: string; famille?: boolean }) {
  const f = MOT_PAR_ID[mot].fiche
  if (f.type === 'nom' && f.genre && famille) return <span className="nature"><IconeGenre genre={f.genre} taille={18} /> nom, genre {f.genre}</span>
  return f.type === 'mot' ? null : <span className="nature">{f.type}</span>
}

export function Scene({ l, cachee, onSuite }: { l: Lecon; cachee: boolean; onSuite: () => void }) {
  const [vues, setVues] = useState<number[]>([])
  const [ligne, setLigne] = useState(-1)
  const { autoAudio, silent } = useAppState().settings
  const lireTout = () => void speakAll(l.scene.map((r) => r.hv), setLigne)
  useEffect(() => {
    if (autoAudio && !silent) lireTout()
    return stopSpeaking
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="page-lecon">
      <div className="page-corps">
        <p className="exo-titre">{cachee ? 'Relis la scène : tu comprends tout ?' : 'La scène'}</p>
        <p className="contexte">{l.contexte}</p>
        <ul className="scene">
          {l.scene.map((r, i) => (
            <li key={i} className={ligne === i ? 'en-cours' : ''}>
              <span className="qui">{r.qui}</span>
              <span className="replique"><PhraseTouche hv={r.hv} /> <Ecouter texte={r.hv} /></span>
              {cachee && !vues.includes(i) ? (
                <button className="voir" onClick={() => setVues([...vues, i])}><Icon name="eye" size={16} /> Voir la traduction</button>
              ) : (
                <span className="trad">{r.fr}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="exo-boutons bas">
        <button className="btn discret" onClick={lireTout}><Icon name="play" size={18} /> Réécouter</button>
        <button className="btn principal" onClick={onSuite}>Continuer</button>
      </div>
    </div>
  )
}

function NouveauMot({ mot, l, onSuite }: { mot: string; l: Lecon; onSuite: () => void }) {
  const m = MOT_PAR_ID[mot]
  useEffect(() => autoSpeak(mot), [mot])
  return (
    <div className="page-lecon">
      <div className="page-corps centre">
        <p className="exo-titre">Nouveau mot</p>
        {/* Les familles sont expliquées au volcan 3 : avant, on dit seulement « nom » */}
        <Nature mot={mot} famille={l.volcan >= 3} />
        <p className="tres-grand hv">{mot}</p>
        <p className="api">{m.fiche.ipa}</p>
        <p className="sens">{m.fr}</p>
        {m.note && <p className="note">{m.note}</p>}
        <Ecouter texte={mot} grand />
      </div>
      <div className="exo-boutons bas"><button className="btn principal" onClick={onSuite}>{l.mots.at(-1) === mot ? 'J’ai compris' : 'Continuer'}</button></div>
    </div>
  )
}

/** Le texte d'une règle, dans la leçon et dans le Lexique. */
export function TexteRegle({ l }: { l: Lecon }) {
  return (
    <div className="regle">
      {l.texte.map((t, i) =>
        t.genre === 'texte' ? (
          <p key={i}><Riche t={t.a} /></p>
        ) : t.genre === 'titre' ? (
          <h3 key={i} className="regle-h">{t.a}</h3>
        ) : t.genre === 'note' ? (
          <p key={i} className="regle-note"><Riche t={t.a} /></p>
        ) : t.genre === 'tableau' ? (
          <p key={i} className={'regle-ligne' + (t.gris ? ' gris' : '')}>
            <Riche t={t.a} hv />
            <span>{t.b}{t.gris && t.ou && <small>à venir : {t.ou}</small>}</span>
          </p>
        ) : (
          <div key={i} className="exemple">
            <div><Riche t={t.a} hv /><span>{t.b}</span></div>
            <Ecouter texte={sansMarque(t.a)} />
          </div>
        ),
      )}
    </div>
  )
}

function Regle({ l, onSuite }: { l: Lecon; onSuite: () => void }) {
  return (
    <div className="page-lecon">
      <div className="page-corps">
        <p className="exo-titre">La règle</p>
        <h1 className="titre-regle">{l.titre}</h1>
        <p className="regle-sous">{l.regle}</p>
        <TexteRegle l={l} />
      </div>
      <div className="exo-boutons bas"><button className="btn principal" onClick={onSuite}>J’ai compris</button></div>
    </div>
  )
}

function Apercu({ l, reprise, onPartir, onZero, onTest, onFermer }: { l: Lecon; reprise: boolean; onPartir: () => void; onZero: () => void; onTest: () => void; onFermer: () => void }) {
  const exemple = l.texte.find((t) => t.genre === 'exemple')
  return (
    <div className="plein">
      <header className="barre"><button className="rond" onClick={onFermer} aria-label="Fermer"><Icon name="close" size={22} /></button><span className="pousse" /><SilentButton /></header>
      <div className="page-lecon">
        <div className="page-corps">
          <p className="doux">Volcan {l.volcan}, leçon {l.rang} sur 12</p>
          <h1 className="titre-lecon">{l.titre}</h1>
          <p className="au-programme">Au programme</p>
          <section className="apercu-bloc">
            <h2>Vocabulaire <span>{l.mots.length} mots</span></h2>
            <ul className="mots-apercu">
              {l.mots.map((m) => <li key={m}><span className="hv">{m}</span><span>{MOT_PAR_ID[m].fr}</span></li>)}
            </ul>
          </section>
          <section className="apercu-bloc">
            <h2>Grammaire</h2>
            <p className="regle-nom">{l.regle}</p>
            <p className="apercu-texte"><Riche t={l.apercu} /></p>
            {exemple && (
              <p className="apercu-exemple"><Riche t={exemple.a} hv /><span>{exemple.b}</span></p>
            )}
          </section>
          {reprise && <p className="doux apercu-reprise">Tu as commencé cette leçon. Tu peux la reprendre où tu l’as laissée, ou la recommencer.</p>}
          <div className="apercu-dragon"><Dragon taille={90} /></div>
        </div>
        <div className="exo-boutons bas colonne">
          <button className="btn principal" onClick={onPartir}>{reprise ? 'Reprendre' : 'Commencer'}</button>
          {reprise ? (
            <button className="btn discret" onClick={onZero}>Recommencer depuis le début</button>
          ) : (
            <button className="btn discret" onClick={onTest}>Je connais déjà</button>
          )}
        </div>
      </div>
    </div>
  )
}

export function Lesson({ id, onFermer }: { id: string; onFermer: () => void }) {
  const s = useAppState()
  const l = LECON_PAR_ID[id]
  const [ouvert, setOuvert] = useState(false)
  const [rate, setRate] = useState(false)
  const [bilan, setBilan] = useState<ReturnType<typeof terminer>>(null)
  const debut = useRef(Date.now())
  const c = s.cours?.lecon === id ? s.cours : null

  useEffect(() => {
    setPage(`Leçon « ${l.titre} »`)
    const annuler = preparerSons()
    return () => {
      annuler()
      stopSpeaking()
    }
  }, [l.titre])

  const brut = c?.etapes[c.faites]
  const e = brut ? lire(brut) : null
  const forme = useMemo(() => (e?.type === 'forme' ? formesLecon(id).find((f) => f.id === e.arg) : undefined), [id, brut])
  useEffect(() => {
    debut.current = Date.now()
    if (ouvert && brut) setWhere({ exercise: brut, state: {} })
  }, [brut, ouvert, c?.faites])

  if (bilan) return <Fin bilan={bilan} onFermer={onFermer} />

  if (!ouvert)
    return (
      <Apercu
        l={l}
        reprise={!!c && !c.test && c.faites > 0}
        onPartir={() => { commencer(id); setOuvert(true) }}
        onZero={() => { logAction('leçon recommencée'); commencer(id, false, true); setOuvert(true) }}
        onTest={() => { logAction('je connais déjà'); commencer(id, true); setOuvert(true) }}
        onFermer={onFermer}
      />
    )

  if (rate)
    return (
      <div className="plein centre-tout">
        <Dragon humeur="surpris" taille={150} />
        <h1>On la fait quand même ?</h1>
        <p className="doux">Une réponse n’était pas juste. La leçon dure trois minutes, et tout sera clair après.</p>
        <div className="exo-boutons colonne">
          <button className="btn principal" onClick={() => { setRate(false); commencer(id) }}>Faire la leçon</button>
          <button className="btn discret" onClick={onFermer}>Plus tard</button>
        </div>
      </div>
    )

  const temps = () => Math.min(180_000, Date.now() - debut.current)
  const suite = (juste?: boolean) => {
    stopSpeaking()
    if (avancer(juste, temps()) === 'rate') return setRate(true)
    const b = terminer()
    if (b) setBilan(b)
  }
  const fini: Fini = (v) => suite(v === 'juste' || v === 'accent')
  if (!c || !e) return null
  const cle = `${c.faites}:${brut}`
  const passer = () => suite()
  const pasEcoute = () => {
    logAction('je ne peux pas écouter')
    sansDictee()
    const b = terminer()
    if (b) setBilan(b)
  }

  return (
    <div className="plein">
      <Barre part={c.faites / c.etapes.length} onFermer={onFermer} droite={<><SilentButton /><FeedbackButton /></>} />
      {e.bis > 0 && <p className="bis">Erreur précédente</p>}
      <Reprise.Provider value={!c.test && e.bis < REPRISES}>
      <div className="etape" key={cle}>
        {e.type === 'scene' && <Scene l={l} cachee={false} onSuite={passer} />}
        {e.type === 'relire' && <Scene l={l} cachee onSuite={passer} />}
        {e.type === 'mot' && <NouveauMot mot={e.arg} l={l} onSuite={passer} />}
        {e.type === 'regle' && <Regle l={l} onSuite={passer} />}
        {e.type === 'ecrire' && <EcrireMot mot={e.arg} onFini={fini} />}
        {e.type === 'forme' && forme && <QuestionForme forme={forme} onFini={fini} />}
        {e.type === 'phrase' && <QuestionPhrase lecon={id} i={Number(e.arg)} onFini={fini} />}
        {e.type === 'choix' && <QuestionChoix lecon={id} onFini={fini} />}
        {e.type === 'dictee' && <Dictee lecon={id} i={Number(e.arg)} pasEcoute={pasEcoute} onFini={fini} />}
        {e.type === 'traduire' && <TraduirePhrase lecon={id} i={Number(e.arg)} onFini={fini} />}
      </div>
      </Reprise.Provider>
    </div>
  )
}
