// Sons de fête calculés par le code (aucun fichier : ça marche hors ligne).
// Les sons imitent de vrais instruments : un marimba (lame de bois frappée), des clochettes et un souffle
// de flamme, avec un peu d'écho et chaque note placée un peu à gauche ou à droite. Calcul en stéréo, 44 100 Hz.

type Instrument = 'marimba' | 'clochette' | 'souffle' | 'grondement' | 'explosion'
type Note = { f: number; t: number; v?: number; i?: Instrument; p?: number; d?: number }

const SR = 44100

// Hauteur des notes (Hz)
const DO3 = 130.81, SOL3 = 196, DO4 = 261.63, MI4 = 329.63, SOL4 = 392, SI4 = 493.88
const DO5 = 523.25, RE5 = 587.33, MI5 = 659.25, SOL5 = 783.99, SI5 = 987.77
const DO6 = 1046.5, RE6 = 1174.66, MI6 = 1318.51, SOL6 = 1567.98, SI6 = 1975.53, DO7 = 2093, RE7 = 2349.32, MI7 = 2637.02

export type Son = 'fin' | 'serie' | 'palier' | 'eruption'

const SONS: Record<Son, { notes: Note[]; echo: number }> = {
  // quatre notes qui montent, puis l'accord de do avec la basse et trois clochettes
  fin: {
    echo: 0.22,
    notes: [
      { f: SOL4, t: 0, v: 0.62, p: -0.25 },
      { f: DO5, t: 0.085, v: 0.68, p: -0.1 },
      { f: MI5, t: 0.17, v: 0.74, p: 0.1 },
      { f: SOL5, t: 0.255, v: 0.8, p: 0.25 },
      { f: DO3, t: 0.4, v: 0.55 },
      { f: DO5, t: 0.4, v: 0.5, p: -0.3 },
      { f: MI5, t: 0.41, v: 0.5, p: 0 },
      { f: SOL5, t: 0.42, v: 0.5, p: 0.3 },
      { f: DO6, t: 0.43, v: 0.85, p: 0.1 },
      { f: MI6, t: 0.5, v: 0.28, i: 'clochette', p: 0.5 },
      { f: SOL6, t: 0.58, v: 0.24, i: 'clochette', p: -0.45 },
      { f: DO7, t: 0.66, v: 0.2, i: 'clochette', p: 0.35 },
    ],
  },
  // la flamme s'allume (souffle), deux notes et l'accord de sol qui scintille
  serie: {
    echo: 0.26,
    notes: [
      { f: 0, t: 0, d: 0.55, v: 0.32, i: 'souffle' },
      { f: RE5, t: 0.32, v: 0.66, p: -0.2 },
      { f: SOL5, t: 0.42, v: 0.74, p: 0.2 },
      { f: SOL3, t: 0.56, v: 0.5 },
      { f: SI5, t: 0.56, v: 0.48, p: -0.3 },
      { f: RE6, t: 0.57, v: 0.48, p: 0.3 },
      { f: SOL5, t: 0.56, v: 0.45, p: 0 },
      { f: SOL6, t: 0.64, v: 0.26, i: 'clochette', p: 0.45 },
      { f: SI6, t: 0.72, v: 0.22, i: 'clochette', p: -0.4 },
      { f: RE7, t: 0.8, v: 0.18, i: 'clochette', p: 0.3 },
    ],
  },
  // petite fanfare, grand accord roulé, pluie de clochettes
  palier: {
    echo: 0.3,
    notes: [
      { f: DO5, t: 0, v: 0.62, p: -0.3 },
      { f: MI5, t: 0.1, v: 0.66, p: -0.1 },
      { f: SOL5, t: 0.2, v: 0.72, p: 0.1 },
      { f: DO6, t: 0.32, v: 0.82, p: 0.3 },
      { f: SOL5, t: 0.5, v: 0.6, p: 0.1 },
      { f: DO6, t: 0.6, v: 0.85, p: 0.25 },
      { f: 0, t: 0.55, d: 0.4, v: 0.22, i: 'souffle' },
      { f: DO3, t: 0.82, v: 0.6 },
      { f: DO4, t: 0.82, v: 0.45, p: -0.2 },
      { f: SOL4, t: 0.835, v: 0.42, p: -0.35 },
      { f: MI5, t: 0.85, v: 0.45, p: 0.35 },
      { f: SOL5, t: 0.865, v: 0.45, p: -0.1 },
      { f: DO6, t: 0.88, v: 0.7, p: 0.15 },
      // l'accord roule doucement, comme au marimba
      ...[0, 1, 2, 3, 4, 5].flatMap((k) => [
        { f: MI5, t: 1.0 + k * 0.11, v: 0.22 - k * 0.03, p: 0.35 },
        { f: SOL5, t: 1.055 + k * 0.11, v: 0.22 - k * 0.03, p: -0.25 },
      ]),
      { f: DO6, t: 0.95, v: 0.26, i: 'clochette', p: -0.5 },
      { f: MI6, t: 1.03, v: 0.24, i: 'clochette', p: 0.5 },
      { f: SOL6, t: 1.11, v: 0.22, i: 'clochette', p: -0.35 },
      { f: DO7, t: 1.19, v: 0.2, i: 'clochette', p: 0.35 },
      { f: MI7, t: 1.27, v: 0.16, i: 'clochette', p: 0 },
    ],
  },
  // la montagne gronde, explose à 1,2 s (comme à l'écran), puis l'accord de do sur la lave qui retombe
  eruption: {
    echo: 0.3,
    notes: [
      { f: 0, t: 0, d: 1.35, v: 0.5, i: 'grondement', p: -0.15 },
      { f: 0, t: 1.2, d: 2.6, v: 1.1, i: 'explosion' },
      { f: 0, t: 1.25, d: 0.9, v: 0.3, i: 'souffle', p: 0.3 },
      { f: DO3, t: 2.7, v: 0.5 },
      { f: DO4, t: 2.7, v: 0.4, p: -0.2 },
      { f: SOL4, t: 2.78, v: 0.42, p: -0.3 },
      { f: DO5, t: 2.86, v: 0.46, p: 0 },
      { f: MI5, t: 2.94, v: 0.5, p: 0.2 },
      { f: SOL5, t: 3.02, v: 0.5, p: 0.35 },
      { f: DO6, t: 3.1, v: 0.6, p: 0.1 },
    ],
  },
}

/** Ajoute une note dans les deux canaux. `brouillon` sert à calculer la note seule avant de la placer. */
function jouer(g: Float32Array, d: Float32Array, brouillon: Float32Array, note: Note, hasard: () => number) {
  const debut = Math.round(note.t * SR)
  const v = note.v ?? 0.7
  const place = g.length - debut
  let longueur = 0

  if (note.i === 'souffle') {
    // bruit qui passe dans un filtre dont la note monte : le « fouff » d'une flamme
    longueur = Math.min(place, Math.round((note.d ?? 0.5) * SR))
    const q = 2.2
    let bande = 0, bas = 0
    for (let i = 0; i < longueur; i++) {
      const x = i / longueur
      // filtre passe-bande (forme de Chamberlin), de 300 à 3 600 Hz
      const f1 = 2 * Math.sin((Math.PI * 300 * Math.pow(12, x)) / SR)
      bas += f1 * bande
      const haut = hasard() * 2 - 1 - bas - bande / q
      bande += f1 * haut
      const env = Math.sin(Math.PI * Math.min(1, x * 1.6)) ** 2 * (1 - x * 0.4)
      brouillon[i] = 2.5 * v * env * bande
    }
  } else if (note.i === 'grondement' || note.i === 'explosion') {
    // bruit sourd : il enfle (grondement) ou claque puis s'assombrit (explosion), avec une note très grave dessous
    const boum = note.i === 'explosion'
    longueur = Math.min(place, Math.round((note.d ?? 1) * SR))
    let a = 0, b = 0, phase = 0
    for (let i = 0; i < longueur; i++) {
      const x = i / longueur
      const coupure = boum ? 160 + 3200 * Math.exp(-x * 9) : 130 + 260 * x
      const k = 1 - Math.exp((-2 * Math.PI * coupure) / SR)
      a += k * (hasard() * 2 - 1 - a)
      b += k * (a - b)
      phase += (2 * Math.PI * (boum ? 42 + 70 * Math.exp(-x * 14) : 48 + 6 * Math.sin(x * 40))) / SR
      const env = boum ? Math.min(1, i / (0.004 * SR)) * Math.exp(-x * 4.2) * (1 - x) : x * x * Math.min(1, (1 - x) * 12) * (0.75 + 0.25 * Math.sin(x * 95))
      brouillon[i] = v * env * (b * (boum ? 4 : 7) + Math.sin(phase) * 0.55)
    }
  } else {
    // Partiels de l'instrument : rapport de fréquence, force, durée de la résonance (s)
    const clochette = note.i === 'clochette'
    const tenue = clochette ? 0.7 : Math.min(0.8, 0.38 * Math.sqrt(523 / note.f))
    const partiels = clochette
      ? [[1, 1, tenue], [2.76, 0.32, tenue * 0.3], [5.4, 0.12, tenue * 0.1], [8.93, 0.05, 0.04]]
      : [[1, 1, tenue], [3.93, 0.2, tenue * 0.18], [9.2, 0.06, 0.03]]
    // la note s'arrête quand on ne l'entend plus (6 fois sa durée de résonance)
    longueur = Math.min(place, Math.round(tenue * 6 * SR))
    brouillon.fill(0, 0, longueur)
    const montee = Math.exp(-1 / ((clochette ? 0.0008 : 0.0018) * SR))
    for (const [ratio, force, duree] of partiels) {
      const f = note.f * ratio
      if (f > SR / 2.2) continue
      // deux oscillateurs à peine désaccordés : le son « respire » au lieu d'être figé
      for (const ecart of [-0.0007, 0.0007]) {
        const w = (2 * Math.PI * f * (1 + ecart)) / SR
        const c = Math.cos(w), s = Math.sin(w)
        const amorti = Math.exp(-1 / (duree * SR))
        const fin = Math.min(longueur, Math.round(duree * 6 * SR))
        let re = 1, im = 0, env = 0.5 * v * force, reste = 1
        for (let i = 0; i < fin; i++) {
          brouillon[i] += (1 - reste) * env * im
          const r = re * c - im * s
          im = re * s + im * c
          re = r
          env *= amorti
          reste *= montee
        }
      }
    }
    // le choc de la baguette : un petit bruit très court et étouffé
    if (!clochette) {
      let lp = 0
      const n2 = Math.min(longueur, Math.round(0.012 * SR))
      for (let i = 0; i < n2; i++) {
        lp += 0.25 * (hasard() * 2 - 1 - lp)
        brouillon[i] += v * 0.35 * lp * Math.exp(-i / (0.0025 * SR))
      }
    }
  }
  const gauche = Math.cos(((1 + (note.p ?? 0)) * Math.PI) / 4)
  const droite = Math.sin(((1 + (note.p ?? 0)) * Math.PI) / 4)
  for (let i = 0; i < longueur; i++) {
    g[debut + i] += brouillon[i] * gauche
    d[debut + i] += brouillon[i] * droite
  }
}

/** Écho de petite salle (réverbération de type « Freeverb » : 8 filtres en peigne et 4 passe-tout). */
function echo(entree: Float32Array, decalage: number): Float32Array {
  const peignes = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((x) => x + decalage)
  const passeTout = [556, 441, 341, 225].map((x) => x + decalage)
  const sortie = new Float32Array(entree.length)
  for (const taille of peignes) {
    const tampon = new Float32Array(taille)
    let k = 0, filtre = 0
    for (let i = 0; i < entree.length; i++) {
      const y = tampon[k]
      filtre = y * 0.75 + filtre * 0.25
      tampon[k] = entree[i] * 0.015 + filtre * 0.82
      sortie[i] += y
      if (++k === taille) k = 0
    }
  }
  for (const taille of passeTout) {
    const tampon = new Float32Array(taille)
    let k = 0
    for (let i = 0; i < sortie.length; i++) {
      const b = tampon[k]
      const x = sortie[i]
      tampon[k] = x + b * 0.5
      sortie[i] = b - x
      if (++k === taille) k = 0
    }
  }
  return sortie
}

/** Calcule un son : deux canaux, volume réglé. Hasard fixe pour que le son soit toujours le même. */
export function calculerSon(quoi: Son): [Float32Array, Float32Array] {
  const { notes, echo: dosage } = SONS[quoi]
  let graine = 7
  const hasard = () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646
  const duree = Math.max(...notes.map((n) => n.t)) + 1.8
  const n = Math.round(duree * SR)
  const g = new Float32Array(n), d = new Float32Array(n), brouillon = new Float32Array(n)
  for (const note of notes) jouer(g, d, brouillon, note, hasard)
  const mono = g.map((x, i) => x + d[i])
  const eg = echo(mono, 0), ed = echo(mono, 23)
  let max = 0
  let dg = 0, dd = 0
  for (let i = 0; i < n; i++) {
    // son un peu adouci dans les aigus, puis fondu à la fin
    const fondu = Math.min(1, (n - i) / (0.4 * SR))
    dg += 0.55 * (g[i] + dosage * 3 * eg[i] - dg)
    dd += 0.55 * (d[i] + dosage * 3 * ed[i] - dd)
    g[i] = dg * fondu
    d[i] = dd * fondu
    max = Math.max(max, Math.abs(g[i]), Math.abs(d[i]))
  }
  const gain = 0.42 / (max || 1)
  for (let i = 0; i < n; i++) (g[i] *= gain), (d[i] *= gain)
  return [g, d]
}

/** Fichier WAV stéréo 16 bits. */
export function enWav([g, d]: [Float32Array, Float32Array]): ArrayBuffer {
  const n = g.length
  const buffer = new ArrayBuffer(44 + n * 4)
  const v = new DataView(buffer)
  const ecrire = (o: number, x: string) => [...x].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  ecrire(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); ecrire(8, 'WAVEfmt '); v.setUint32(16, 16, true)
  v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true)
  v.setUint16(32, 4, true); v.setUint16(34, 16, true); ecrire(36, 'data'); v.setUint32(40, n * 4, true)
  // échantillons gauche et droite à la suite (les téléphones lisent tous dans l'ordre « petit-boutiste »)
  const e = new Int16Array(buffer, 44, n * 2)
  for (let i = 0; i < n; i++) {
    e[2 * i] = Math.round(Math.max(-1, Math.min(1, g[i])) * 32767)
    e[2 * i + 1] = Math.round(Math.max(-1, Math.min(1, d[i])) * 32767)
  }
  return buffer
}
