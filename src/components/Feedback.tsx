// Bouton feedback (présent sur toutes les pages), panneau d'envoi et écran de plantage.
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  addFeedback,
  FEEDBACK_TYPES,
  logError,
  MAX_TEXT,
  setFeedbackOpen,
  snapshot,
  useFeedbackOpen,
  type FeedbackContext,
  type FeedbackType,
} from '../lib/feedback'
import { canSend, flushFeedback } from '../lib/feedbackSend'
import { Icon } from './icons'
import { Dragon } from './Dragon'

export function FeedbackButton({ floating = false }: { floating?: boolean }) {
  return (
    <button
      className={'rond' + (floating ? ' fb-float' : '')}
      onClick={(e) => {
        e.stopPropagation()
        setFeedbackOpen(true)
      }}
      aria-label="Donner un feedback"
    >
      <Icon name="chat" size={20} />
    </button>
  )
}

/** Panneau affiché par-dessus la page : la page reste en place derrière. */
export function FeedbackHost() {
  const open = useFeedbackOpen()
  if (!open) return null
  return <FeedbackPanel onClose={() => setFeedbackOpen(false)} />
}

function whereLine(c: FeedbackContext): string {
  const w = c.where
  return [w.page, w.word && `mot ${w.word}`, w.exercise].filter(Boolean).join(' · ')
}

export function FeedbackPanel({ onClose, initialType, context }: { onClose: () => void; initialType?: FeedbackType; context?: FeedbackContext }) {
  // Le contexte est figé à l'ouverture : il décrit la page, pas le panneau
  const [ctx] = useState<FeedbackContext>(() => context ?? snapshot())
  const [type, setType] = useState<FeedbackType | null>(initialType ?? null)
  const [text, setText] = useState('')
  const [details, setDetails] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  async function send() {
    if (!type) return
    addFeedback(type, text, ctx)
    if (!canSend()) {
      setDone('Merci ! C’est noté sur le téléphone. Envoie le rapport depuis Réglages.')
    } else {
      setDone('Merci ! Envoi en cours…')
      const n = await flushFeedback()
      setDone(n ? 'Merci ! C’est envoyé.' : 'Merci ! C’est noté, l’envoi se fera dès que possible.')
    }
    closeTimer.current = setTimeout(onClose, 1400)
  }

  return (
    <div className="fb-overlay fade-in" data-feedback-panel onClick={onClose}>
      <div className="fb-panel" role="dialog" aria-label="Feedback" onClick={(e) => e.stopPropagation()}>
        <div className="fb-head">
          <h2>Un retour ?</h2>
          <button className="rond" onClick={onClose} aria-label="Fermer">
            <Icon name="close" size={22} />
          </button>
        </div>

        {done ? (
          <div className="fb-done">
            <Dragon taille={110} />
            <p>{done}</p>
          </div>
        ) : (
          <>
            <p className="doux petit">Ici : {whereLine(ctx)}</p>
            <div className="fb-types">
              {FEEDBACK_TYPES.map((t) => (
                <button key={t.id} className={'fb-type' + (type === t.id ? ' on' : '')} onClick={() => setType(t.id)} aria-pressed={type === t.id}>
                  <span className="fb-emoji">{t.emoji}</span>
                  <b>{t.label}</b>
                  <span className="doux petit">{t.hint}</span>
                </button>
              ))}
            </div>
            <textarea
              className="fb-text"
              value={text}
              maxLength={MAX_TEXT}
              onChange={(e) => setText(e.target.value)}
              placeholder="Explique en quelques mots (facultatif)"
              rows={3}
            />
            <button className="btn principal large" disabled={!type} onClick={send}>
              Envoyer
            </button>
            <button className="lien petit" onClick={() => setDetails((d) => !d)}>
              {details ? 'Masquer' : 'Voir'} ce qui est envoyé
            </button>
            {details && (
              <div className="fb-details">
                <p className="doux petit">
                  Ton message, la page et l’exercice, tes 20 dernières touches, les erreurs récentes, tes réglages et des infos sur le téléphone.
                  Ni nom, ni son, ni photo.
                </p>
                <pre>{JSON.stringify(ctx, null, 2)}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function crashContext(error: Error): FeedbackContext {
  const c = snapshot()
  return { ...c, where: { ...c.where, page: `Plantage (${c.where.page})`, state: { ...c.where.state, erreur: error.message } } }
}

/** Si l'app plante : un écran propose d'envoyer le bug, sans toucher à la progression. */
export class CrashGuard extends Component<{ children: ReactNode }, { error: Error | null; report: boolean }> {
  state = { error: null as Error | null, report: false }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    logError(`plantage : ${error.message} ${(info.componentStack ?? '').split('\n').slice(0, 4).join(' ').trim()}`)
  }

  render() {
    const { error, report } = this.state
    if (!error) return this.props.children
    return (
      <div className="crash">
        <Dragon humeur="triste" taille={150} />
        <h1>Oups, l’app a planté</h1>
        <p className="doux">Ta progression est enregistrée, rien n’est perdu.</p>
        <button className="btn principal large" onClick={() => this.setState({ report: true })}>
          Envoyer le bug
        </button>
        <button className="btn discret large" onClick={() => location.reload()}>
          Relancer l’app
        </button>
        {report && (
          <FeedbackPanel
            initialType="bug"
            context={crashContext(error)}
            onClose={() => this.setState({ report: false })}
          />
        )}
      </div>
    )
  }
}
