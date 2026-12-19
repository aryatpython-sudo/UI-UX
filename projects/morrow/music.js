// An original 16-bar bossa in F. Notes are MIDI pitches, times are eighths.
// Each bar gives the two bass notes, a piano voicing and a sparse upper line.
const score = [
  [[41, 36], [52, 57, 60, 67], [[1, 69], [3, 72], [4, 74], [6, 72]]],
  [[38, 45], [54, 57, 60, 63], [[2, 69], [5, 66]]],
  [[43, 38], [53, 58, 62, 67], [[0, 70], [3, 74]]],
  [[36, 43], [52, 58, 62, 69], [[1, 76], [3, 74], [5, 72], [7, 70]]],
  [[45, 40], [55, 60, 64, 71], [[0, 72], [4, 76], [5, 74], [7, 72]]],
  [[38, 45], [54, 60, 64, 69], [[2, 69]]],
  [[43, 38], [53, 58, 62, 65], [[1, 70], [3, 69], [4, 67]]],
  [[36, 43], [52, 58, 62, 69], [[6, 67]]],
  [[34, 41], [53, 57, 62, 72], [[0, 74], [3, 77], [6, 74]]],
  [[34, 41], [53, 55, 61, 65], [[1, 73], [4, 72], [6, 70]]],
  [[33, 40], [55, 60, 64, 71], [[0, 72], [3, 76], [4, 74], [6, 72]]],
  [[38, 45], [54, 57, 60, 63], [[2, 69], [7, 66]]],
  [[43, 38], [53, 58, 62, 65], [[0, 67], [3, 70], [5, 74]]],
  [[36, 43], [52, 58, 62, 69], [[1, 72], [3, 70], [6, 67]]],
  [[41, 36], [53, 57, 62, 67], [[0, 69], [4, 65]]],
  [[36, 43], [53, 58, 62, 67], []],
]

const eighth = 30 / 84
const comp = [[0, 3, 6], [1, 4], [0, 3, 7], [2, 5]]
const variation = () => 0.92 + Math.random() * 0.16

function instruments(ctx, out) {
  const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
  const keys = wave([0, 1, 0.11, 0.06, 0.02])
  const tine = wave([0, 0, 0.35, 1, 0, 0.2])
  const bass = wave([0, 1, 0.62, 0.27, 0.1, 0.05])

  // A short, dark stereo room gives the piano space without clouding the bass.
  const room = ctx.createConvolver()
  const tail = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.55), ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = tail.getChannelData(channel)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4
  }
  room.buffer = tail
  const wet = ctx.createGain()
  wet.gain.value = 0.14
  room.connect(wet).connect(out)

  function tone(shape, hz, at, level, length) {
    const source = ctx.createOscillator()
    const amp = ctx.createGain()
    source.setPeriodicWave(shape)
    source.frequency.value = hz
    const env = amp.gain
    env.setValueAtTime(0, at)
    env.linearRampToValueAtTime(level, at + 0.009)
    env.exponentialRampToValueAtTime(level * 0.29, at + length)
    env.setTargetAtTime(0, at + length, shape === keys ? 0.07 : 0.023)
    source.connect(amp).connect(out)
    if (shape === keys) amp.connect(room)
    source.start(at)
    source.stop(at + length + 0.55)
  }

  function piano(note, at, level, length) {
    const hz = 440 * 2 ** ((note - 69) / 12)
    const velocity = level * variation()
    tone(keys, hz, at, velocity, length)
    tone(tine, hz * 1.002, at, velocity * 0.2, 0.09)
  }

  const brush = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.32), ctx.sampleRate)
  const noise = brush.getChannelData(0)
  for (let i = 0; i < noise.length; i++) {
    const t = i / ctx.sampleRate
    noise[i] = (Math.random() * 2 - 1) * Math.min(1, t * 100) * Math.exp(-21 * t)
  }
  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 4000
  band.connect(out)

  return (step, at) => {
    const bar = Math.floor(step / 8) % score.length
    const beat = step % 8
    const [roots, voicing, melody] = score[bar]
    if (beat % 4 === 0) {
      const hz = 440 * 2 ** ((roots[beat / 4] - 69) / 12)
      tone(bass, hz, at, 0.13 * variation(), eighth * 2.8)
    }
    if (comp[bar % 4].includes(beat)) {
      voicing.forEach((note, i) => piano(note, at + i * 0.009, 0.04, eighth * (beat % 2 ? 1.1 : 1.9)))
    }
    const lead = melody.find(([offset]) => offset === beat)
    if (lead) piano(lead[1], at + 0.025, 0.063, eighth * 1.45)

    const stroke = ctx.createBufferSource()
    const accent = beat % 4 === 2
    stroke.buffer = brush
    stroke.playbackRate.value = (accent ? 0.76 : 1.6) * variation()
    const volume = ctx.createGain()
    volume.gain.value = (accent ? 0.033 : 0.012) * variation()
    stroke.connect(volume).connect(band)
    stroke.start(at)
  }
}

export function createMusic() {
  let active
  async function play() {
    if (active) return
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const out = ctx.createGain()
    const session = { ctx, out }
    active = session
    try {
      await ctx.resume()
      if (active !== session) return
      out.connect(ctx.destination)
      const playStep = instruments(ctx, out)
      let at = ctx.currentTime + 0.035
      let step = 0
      // Schedule against the audio clock. Skip stale beats after a tab sleeps.
      function schedule() {
        const now = ctx.currentTime
        while (at < now + 1.5) {
          if (at >= now) playStep(step, at + (step % 2 ? 0.018 : 0))
          step++
          at += eighth
        }
      }
      schedule()
      session.timer = window.setInterval(schedule, 250)
    } catch (error) {
      if (active === session) stop()
      throw error
    }
  }

  function stop() {
    if (!active) return
    const { ctx, out, timer } = active
    active = null
    window.clearInterval(timer)
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.018)
    window.setTimeout(() => ctx.close().catch(() => {}), 150)
  }

  return { play, stop }
}
