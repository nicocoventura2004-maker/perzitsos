// Lexique : tous les mots avec leurs tableaux complets, et toutes les règles.
import { useMemo, useState, type ReactNode } from 'react'
import { Icon } from '../components/icons'
import { Ecouter, IconeGenre, Note } from '../components/ui'
import { CAS, GENRES, LECONS, LECON_PAR_ID, MOTS, MOT_PAR_ID, NOM_GENRE, TEMPS, variantes, type Genre, type Lecon, type Mot } from '../data/lecons'
import { sansAccent } from '../lib/juger'
import { AIDE_LETTRE, formatIntervalle, lettre, lettreMot, LETTRES, ouverte } from '../lib/srs'
import { useAppState, type Lettre } from '../lib/store'
import { Nature, TexteRegle } from './Lesson'

const PERSONNES = ['je', 'tu', 'il, elle', 'nous', 'vous', 'ils, elles']
const simple = (s: string) => sansAccent(s.replace(/\u2060/g, '').normalize('NFC').toLowerCase()).normalize('NFD').replace(/[\u0300-\u036f]/g, '')

type Filtre = 'tous' | 'appris' | 'nouveau' | Lettre
const FILTRES: [Filtre, string][] = [['tous', 'Tous'], ['appris', 'Appris'], ['nouveau', 'Pas encore vus']]

export function Lexique({ ouvrir }: { ouvrir: (id: string) => void }) {
  const s = useAppState()
  const [onglet, setOnglet] = useState<'mots' | 'grammaire'>('mots')
  const [q, setQ] = useState('')
  const [filtre, setFiltre] = useState<Filtre>('tous')
  const [mot, setMot] = useState<string | null>(null)
  const [regle, setRegle] = useState<string | null>(null)

  const liste = useMemo(() => {
    const t = simple(q.trim())
    return MOTS.filter((m) => {
      if (t && !simple(m.id).includes(t) && !simple(m.fr).includes(t)) return false
      const f = lettreMot(s, m.id)
      return filtre === 'tous' || (filtre === 'appris' ? !!f : filtre === 'nouveau' ? !f : f === filtre)
    }).sort((a, b) => simple(a.id).localeCompare(simple(b.id)))
  }, [q, filtre, s])
  const regles = LECONS.filter((l) => !q.trim() || simple(`${l.regle} ${l.titre}`).includes(simple(q.trim())))

  return (
    <div className="ecran lexique">
      <div className="lexique-tete">
        <h1>Lexique</h1>
        <div className="segment" role="tablist">
          <button role="tab" aria-selected={onglet === 'mots'} className={onglet === 'mots' ? 'on' : ''} onClick={() => setOnglet('mots')}>Mots</button>
          <button role="tab" aria-selected={onglet === 'grammaire'} className={onglet === 'grammaire' ? 'on' : ''} onClick={() => setOnglet('grammaire')}>Grammaire</button>
        </div>
        <label className="recherche">
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={onglet === 'mots' ? 'Valyrien ou français' : 'Chercher une règle'} aria-label="Chercher" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        </label>
        {onglet === 'mots' && (
          <>
            <div className="filtres">
              {FILTRES.map(([f, nom]) => <button key={f} className={filtre === f ? 'puce on' : 'puce'} aria-pressed={filtre === f} onClick={() => setFiltre(f)}>{nom}</button>)}
            </div>
            <div className="filtres-notes" aria-label="Note">
              {LETTRES.map((x) => <button key={x} className={filtre === x ? 'puce on' : 'puce'} aria-pressed={filtre === x} aria-label={`Note ${x}`} onClick={() => setFiltre(filtre === x ? 'tous' : x)}>{x}</button>)}
            </div>
          </>
        )}
      </div>
      {onglet === 'mots' ? (
        <>
          <p className="doux petit compte">{liste.length} mot{liste.length > 1 ? 's' : ''}</p>
          <ul className="liste">
            {liste.map((m) => (
              <li key={m.id}>
                <button onClick={() => setMot(m.id)}>
                  <Note lettre={lettreMot(s, m.id)} />
                  <span className="hv">{m.id}</span>
                  <span className="liste-fr">{m.fr}</span>
                  {m.fiche.genre && m.fiche.type === 'nom' && <IconeGenre genre={m.fiche.genre} taille={18} />}
                </button>
              </li>
            ))}
          </ul>
          {!liste.length && <p className="vide">Aucun mot ici.</p>}
        </>
      ) : (
        <ul className="liste regles">
          {regles.map((l, i) => (
            <li key={l.id}>
              {(i === 0 || regles[i - 1].volcan !== l.volcan) && <h2>Volcan {l.volcan}</h2>}
              <button onClick={() => setRegle(l.id)}>
                <Note lettre={s.lecons[l.id] ? lettre(s, `g:${l.id}`) ?? 'F' : null} />
                <span className="liste-regle"><b>{l.titre}</b><span>{l.regle}</span></span>
              </button>
            </li>
          ))}
          {!regles.length && <li className="vide">Aucune règle trouvée.</li>}
        </ul>
      )}
      {mot && <Feuille onFermer={() => setMot(null)}><FicheMot key={mot} m={MOT_PAR_ID[mot]} /></Feuille>}
      {regle && <Feuille onFermer={() => setRegle(null)}><FicheRegle l={LECON_PAR_ID[regle]} ouverte={ouverte(s, regle)} ouvrir={ouvrir} /></Feuille>}
    </div>
  )
}

function Feuille({ onFermer, children }: { onFermer: () => void; children: ReactNode }) {
  return (
    <div className="voile" onClick={onFermer}>
      <div className="feuille" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="rond fermer" onClick={onFermer} aria-label="Fermer"><Icon name="close" size={22} /></button>
        {children}
      </div>
    </div>
  )
}

/** « Note C : tient 12 à 30 jours, prochaine révision dans 9 jours » */
function LigneNote({ cle }: { cle: string }) {
  const s = useAppState()
  const carte = s.cards[cle]
  const x = lettre(s, cle)
  if (!carte || !x) return null
  return (
    <p className="ligne-note">
      <Note lettre={x} />
      <span>Note {x} : {AIDE_LETTRE[x]}, prochaine révision {carte.due < Date.now() ? 'aujourd’hui' : formatIntervalle(carte.due - Date.now())}</span>
    </p>
  )
}

function FicheRegle({ l, ouverte, ouvrir }: { l: Lecon; ouverte: boolean; ouvrir: (id: string) => void }) {
  return (
    <>
      <p className="doux petit">Volcan {l.volcan}, leçon {l.rang}</p>
      <LigneNote cle={`g:${l.id}`} />
      <h2 className="titre-regle">{l.titre}</h2>
      <p className="regle-sous">{l.regle}</p>
      <TexteRegle l={l} />
      {ouverte && <button className="btn discret large" onClick={() => ouvrir(l.id)}>Ouvrir la leçon</button>}
    </>
  )
}

const Case = ({ c }: { c: string | undefined }) => <td className="hv">{variantes(c).map((v, i) => <span key={i}>{i > 0 && <br />}{v}</span>)}</td>

function FicheMot({ m }: { m: Mot }) {
  const s = useAppState()
  const f = m.fiche
  const l = LECON_PAR_ID[m.lecon]
  const phrases = LECONS.flatMap((x) => [...x.texte.filter((t) => t.genre === 'exemple').map((t) => ({ hv: t.a.replace(/[{}]/g, ''), fr: t.b })), ...x.scene.map((r) => ({ hv: r.hv, fr: r.fr }))])
    .filter((p) => p.hv.toLowerCase().split(/[^\p{L}]+/u).includes(m.id.toLowerCase()))
    // La même phrase peut être dans la règle et dans la scène
    .filter((p, i, l) => l.findIndex((x) => x.hv === p.hv) === i)
    .slice(0, 2)
  return (
    <>
      <Nature mot={m.id} />
      <h2 className="fiche-mot hv">{m.id} <Ecouter texte={m.id} /></h2>
      {f.ipa && <p className="api">{f.ipa}</p>}
      <p className="sens">{m.fr}</p>
      {m.note && <p className="note">{m.note}</p>}
      <LigneNote cle={`m:${m.id}`} />
      <p className="doux petit">{s.appris[m.id] ? '' : 'Pas encore vu · '}Volcan {m.volcan}, leçon {l.rang}</p>
      {phrases.map((p) => <div key={p.hv} className="exemple"><div><span className="hv">{p.hv}</span><span>{p.fr}</span></div><Ecouter texte={p.hv} /></div>)}
      {f.cas && <TableauNom cas={f.cas} />}
      {f.temps && <TableauVerbe temps={f.temps} />}
      {f.avant && <TableauAdjectif avant={f.avant} apres={f.apres} />}
    </>
  )
}

function TableauNom({ cas }: { cas: string[][] }) {
  const [rare, setRare] = useState(false)
  const aRare = cas.some((r) => r[2] || r[3])
  const cols = rare ? [2, 3] : cas.some((r) => r[1]) ? [0, 1] : [0]
  return (
    <>
      {aRare && (
        <div className="segment petit-seg">
          <button className={rare ? '' : 'on'} onClick={() => setRare(false)}>Un, plusieurs</button>
          <button className={rare ? 'on' : ''} onClick={() => setRare(true)}>Quelques, tous</button>
        </div>
      )}
      <table className="tableau">
        <thead><tr><th>Rôle</th>{cols.map((c) => <th key={c}>{['Singulier', 'Pluriel', 'Quelques', 'Tous'][c]}</th>)}</tr></thead>
        <tbody>{CAS.map((c, i) => cas[i] && cols.some((k) => cas[i][k]) && <tr key={c}><Role c={c} />{cols.map((k) => <Case key={k} c={cas[i][k]} />)}</tr>)}</tbody>
      </table>
    </>
  )
}

function Role({ c }: { c: string }) {
  const [a, b] = c.replace(')', '').split(' (')
  return <th scope="row">{a}<small>{b}</small></th>
}

function TableauVerbe({ temps }: { temps: Record<string, string[]> }) {
  const [t, setT] = useState('Present')
  return (
    <>
      <div className="filtres">{TEMPS.filter(([k]) => temps[k]).map(([k, nom]) => <button key={k} className={t === k ? 'puce on' : 'puce'} onClick={() => setT(k)}>{nom}</button>)}</div>
      <table className="tableau"><tbody>{(temps[t] ?? []).map((v, i) => v && <tr key={i}><th scope="row">{PERSONNES[i]}</th><Case c={v} /></tr>)}</tbody></table>
      {temps.Imperative && (
        <table className="tableau">
          <thead><tr><th colSpan={2}>Ordre (impératif)</th></tr></thead>
          <tbody>{temps.Imperative.map((v, i) => v && <tr key={i}><th scope="row">{['à une personne', 'à plusieurs'][i]}</th><Case c={v} /></tr>)}</tbody>
        </table>
      )}
    </>
  )
}

function TableauAdjectif({ avant, apres }: { avant: string[][]; apres?: string[][] }) {
  const [g, setG] = useState<Genre>('lune')
  const [ap, setAp] = useState(false)
  const t = ap && apres ? apres : avant
  const k = GENRES.indexOf(g) * 2
  return (
    <>
      <div className="segment petit-seg">
        {GENRES.map((x) => <button key={x} className={x === g ? 'on' : ''} aria-label={NOM_GENRE[x]} onClick={() => setG(x)}><IconeGenre genre={x} taille={18} /> {x}</button>)}
      </div>
      {apres && (
        <div className="segment petit-seg">
          <button className={ap ? '' : 'on'} onClick={() => setAp(false)}>Avant le nom</button>
          <button className={ap ? 'on' : ''} onClick={() => setAp(true)}>Après le nom</button>
        </div>
      )}
      <table className="tableau">
        <thead><tr><th>Rôle</th><th>Singulier</th><th>Pluriel</th></tr></thead>
        <tbody>{CAS.map((c, i) => t[i] && <tr key={c}><Role c={c} /><Case c={t[i][k]} /><Case c={t[i][k + 1]} /></tr>)}</tbody>
      </table>
    </>
  )
}
