// Synthesised environmental beds. Nothing is requested until the listener
// chooses sound. Keep the five independent loops out of phase with one another.
const habitats = [
  { grass: 0.107, grove: 0.063, lake: 0.072 },
  { grass: 0.056, lake: 0.52, grove: 0.055 },
  { grass: 0.097, grove: 0.104 },
  { grove: 0.262, lake: 0.27 },
  { grove: 0.119, lake: 0.26 },
  { grove: 0.133, grass: 0.026 },
  { water: 0.537, lake: 0.251 },
  { water: 0.804, shore: 0.018 },
  { shore: 0.198, grass: 0.041 },
  { lake: 0.49, water: 0.458 },
  { grass: 0.081, grove: 0.151, lake: 0.181 },
  { grass: 0.095, lake: 0.291, grove: 0.054 },
  { grass: 0.15, grove: 0.048 },
  { grass: 0.1, grove: 0.097 },
  { grass: 0.068, lake: 0.216, grove: 0.184 },
  { lake: 0.428, grove: 0.197 },
  { grove: 0.34, lake: 0.121 },
  { grove: 0.114, lake: 0.383 },
  { grove: 0.106, grass: 0.091 },
  { shore: 0.11, lake: 0.35, water: 0.298 },
  { shore: 0.056, water: 0.652 },
  { lake: 0.58, grass: 0.094 },
]
const rates = { grove: 1, grass: 0.874, water: 0.992, lake: 1.011, shore: 0.968 }
export function soundscape() {
  let context,
    master,
    token = 0
  const beds = new Map()
  function level(node, gain, fade) {
    node.gain.cancelScheduledValues(context.currentTime)
    node.gain.setTargetAtTime(gain, context.currentTime, fade)
  }
  async function bed(id) {
    const data = await fetch('sound/' + id + '.mp3')
    if (!data.ok) throw Error(id)
    const buffer = await context.decodeAudioData(await data.arrayBuffer())
    const node = context.createBufferSource(),
      channel = context.createGain()
    node.buffer = buffer
    node.loop = true
    node.playbackRate.value = rates[id]
    channel.gain.value = 0
    node.connect(channel).connect(master)
    node.start(0, Math.random() * buffer.duration)
    return channel
  }
  function duck(voice) {
    if (master) level(master, voice ? 0.18 : 0.76, voice ? 0.078 : 0.47)
  }
  async function listen(enabled, i, focus = false, night = false) {
    const version = ++token
    if (!enabled || document.hidden) {
      if (!context) return
      if (document.hidden) return context.suspend()
      for (let task of beds.values())
        task.then(
          (n) => level(n, 0, 0.045),
          () => {},
        )
      setTimeout(() => {
        if (version === token) context.suspend().catch(() => {})
      }, 360)
      return
    }
    if (!context) {
      context = new (window.AudioContext || window.webkitAudioContext)()
      master = context.createGain()
      master.gain.value = 0.76
      master.connect(context.destination)
    }
    await context.resume()
    if (token !== version) return
    const weights = { ...habitats[i] }
    if (focus && [6, 7, 9].includes(i)) {
      weights.water = 0.927
      weights.lake = i === 9 ? 0.16 : 0
    }
    if (night && weights.grove) weights.grove *= 0.53
    for (let id of Object.keys(weights))
      if (!beds.has(id))
        beds.set(
          id,
          bed(id).catch((e) => {
            beds.delete(id)
            throw e
          }),
        )
    await Promise.all(
      [...beds].map(async ([id, task]) => {
        const n = await task
        if (version === token) level(n, weights[id] || 0, 0.39)
      }),
    )
  }
  return { listen, duck }
}
