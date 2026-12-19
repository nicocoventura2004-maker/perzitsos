// Calcule les sons de fête à côté de l'écran, pour ne jamais le figer (voir fete.ts).
import { calculerSon, enWav, type Son } from './sons'

self.onmessage = (e: MessageEvent<Son>) => {
  const wav = enWav(calculerSon(e.data))
  ;(self as unknown as Worker).postMessage({ quoi: e.data, wav }, [wav])
}
