// Mode silencieux, à portée de main dans les transports : aucun son automatique, pas de dictée.
import { setState, useAppState } from '../lib/store'
import { stopSpeaking } from '../lib/speech'
import { Icon } from './icons'

export function SilentButton() {
  const { silent } = useAppState().settings
  return (
    <button
      className="rond"
      aria-pressed={silent}
      aria-label={silent ? 'Remettre le son' : 'Passer en mode silencieux'}
      onClick={() => {
        if (!silent) stopSpeaking()
        setState((s) => ({ ...s, settings: { ...s.settings, silent: !silent } }))
      }}
    >
      <Icon name={silent ? 'mute' : 'speaker'} size={20} />
    </button>
  )
}
