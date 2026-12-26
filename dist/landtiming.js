// A gesture has a preparation, a hold and a recovery. Zero velocity at
// both ends keeps the animal still between deliberate movements.
export function ease(a, b, x) {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export function reach(t, begin, rise, hold, fall) {
  const top = begin + rise
  return ease(begin, top, t) - ease(top + hold, top + hold + fall, t)
}
// Finite bouts for chewing, probing and tapping. The downstroke can be
// shorter than the return. The rest of the cycle is spent at rest.
export function bout(t, start, interval, count, duty = 0.76, attack = 0.43) {
  const n = (t - start) / interval
  if (n < 0 || n >= count) return 0
  const p = (n - Math.floor(n)) / duty
  return p >= 1 ? 0 : p < attack ? ease(0, attack, p) : ease(1, attack, p)
}
export function player(period, phase, pose) {
  const offset = (phase % 1) * period
  const rate = 1 + 0.048 * Math.sin(phase * 17.27)
  function play(dt, elapsed) {
    const local = elapsed * rate + offset
    pose(local % period, local)
  }
  play(0, 0)
  return play
}
