import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { CrashGuard } from './components/Feedback'
import { startFeedbackCapture } from './lib/feedback'
import { surveillerEcran } from './lib/ecran'
import { startSauvegarde } from './lib/enLigne'
import { startFeedbackSync } from './lib/feedbackSend'
import { startAudioPrefetch } from './lib/speech'
import { startUpdates } from './lib/update'
import './fonts.css'
import './styles.css'

surveillerEcran()
startUpdates()
startFeedbackCapture()
startFeedbackSync()
startSauvegarde()
void startAudioPrefetch()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashGuard>
      <App />
    </CrashGuard>
  </StrictMode>,
)
