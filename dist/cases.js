// Distances along each side of the same walk. W, H and D are the glass interior,
// in metres. Habitat heights put a leaf or a perch close to a visitor's eye line.
function unit(id, x, side, w, h, d, habitat, yaw = 0, elev = 0.33, opt = {}) {
  const floor = h > 1.8 ? 0.16 : h > 1.2 ? 0.61 : h > 0.75 ? 0.91 : 1.13
  return { id, x, side, z: side * (2.58 + d * 0.5), w, h, d, floor, habitat, yaw, elev, opt, sign: x }
}
export const cases = {
  4: [
    unit('python', -24, -1, 1.8, 1.6, 1.2, 'tree', 0, 0.11, { anatomy: 3 }),
    unit('komodo', -24, 1, 7.82, 2.7, 4.8, 'scrub', -16, 0.25, { brightness: 3.23 }),
    unit('chameleon', -14.4, -1, 1.43, 1.31, 1.13, 'branch', -35, 0.185),
    unit('tortoise', -14.4, 1, 7.82, 2.7, 4.54, 'scrub', -43, 0.34, { brightness: 3.14 }),
    unit('tokay', -4.8, -1, 1.6, 1.34, 1.09, 'timber', -37, 0.39, { brightness: 0.83 }),
    unit('cobra', -4.8, 1, 3.69, 1.98, 2.08, 'scrub', 11, 0.456, { brightness: 5.34 }),
    unit('gecko', 4.8, -1, 1.2, 0.65, 0.65, 'sand', 0, 0.26, { anatomy: 2 }),
    unit('flying', 4.8, 1, 1.76, 1.15, 1.22, 'timber', -63, 0.56, { brightness: 1.28, clip: 0 }),
    unit('poison', 14.4, -1, 1.24, 0.89, 0.78, 'leaf', -42, 0.51),
    unit('fringe', 14.4, 1, 1.55, 1.12, 0.83, 'leaf', -29, 0.265),
    unit('tigerfrog', 24, -1, 1.16, 0.95, 0.83, 'leaf', -105, 0.369),
    unit('agama', 24, 1, 1.84, 1.21, 1.21, 'scrub', -50, 0.46, { brightness: 1.61 }),
    unit('golden', 30.67, -1, 1.15, 0.978, 0.87, 'leaf', 38, 0.28, { brightness: 1.08 }),
  ],
  5: [
    unit('morpho', -24, -1, 1.2, 1, 0.9, 'nectar', 0, 0.96, { anatomy: 1 }),
    unit('monarch', -24, 1, 1.28, 0.93, 0.96, 'flower', -38, 0.34),
    unit('mantis', -14.4, -1, 0.86, 0.71, 0.72, 'leaf', -9, 0.217, { brightness: 1.17 }),
    unit('dragonfly', -14.4, 1, 0.91, 0.74, 0.68, 'leaf', -52, 0.47),
    unit('bee', -4.8, -1, 0.85, 0.63, 0.62, 'flower', -49, 0.36, { brightness: 1.42 }),
    unit('ant', -4.8, 1, 0.81, 0.66, 0.52, 'leaf', 57, 0.34, { brightness: 1.3 }),
    unit('beetle', 4.8, -1, 1.17, 0.79, 0.75, 'timber', -55, 0.481, { brightness: 1.208 }),
    unit('ladybug', 4.8, 1, 0.81, 0.62, 0.66, 'leaf', 38, 0.52, { brightness: 1.24 }),
    unit('jumping', 14.4, -1, 0.83, 0.62, 0.56, 'leaf', -19, 0.26, { brightness: 1.27 }),
    unit('spider', 14.4, 1, 1.26, 0.79, 0.77, 'soil', -33, 0.558, { brightness: 1.56 }),
    unit('scorpion', 24, -1, 1.36, 0.78, 0.76, 'scrub', -51, 0.68, {
      brightness: 3.16,
      tint: 0x6289bf,
      clip: 3,
    }),
    unit('roach', 24, 1, 1.03, 0.72, 0.7, 'timber', -53, 0.453, { brightness: 1.44 }),
  ],
}

cases[17] = [
  unit('bearded', 0, -1, 1.76, 1.19, 1.18, 'scrub', -61, 0.44, { brightness: 1.26 }),
  unit('ringgecko', 0, -1, 1.25, 0.934, 0.822, 'scrub', 46, 0.76, { brightness: 1.04 }),
  unit('mamushi', 0, -1, 1.74, 1.08, 1.21, 'forest', 30, 0.74, {
    brightness: 1.14,
  }),
  unit('iguana', 0, -1, 2.24, 1.61, 1.64, 'canopy', -59, 0.23, { brightness: 1.36 }),
  unit('house', 0, -1, 1.04, 0.904, 0.846, 'timber', 33, 0.72, { brightness: 1.02 }),
  unit('grasslizard', 0, -1, 1.112, 0.781, 0.76, 'grass', -38, 0.53, {
    brightness: 1.11,
  }),
  unit('easternbox', 0, -1, 1.51, 1.11, 1.088, 'forest', 36, 0.43, { brightness: 1.1 }),
  unit('firebelly', 0, -1, 1.36, 0.779, 0.891, 'stream', -69, 0.46, {
    brightness: 1.66,
  }),
  unit('whites', 0, -1, 1.25, 0.984, 0.872, 'leaf', 34, 0.41, { brightness: 1.54 }),
  unit('fowler', 0, -1, 1.05, 0.893, 0.792, 'stream', -29, 0.39, { brightness: 1.24 }),
  unit('mint', 0, -1, 1.164, 0.992, 0.847, 'leaf', 41, 0.36, { brightness: 1.04 }),
  unit('japanesetree', 0, -1, 1.117, 0.878, 0.883, 'leaf', 36, 0.44, { brightness: 1.08 }),
  unit('redeye', 0, -1, 1.234, 1.21, 0.943, 'leaf', -43, 0.35, {}),
]
cases[18] = [
  unit('tryp', 0, -1, 1.31, 0.992, 1.017, 'timber', -56, 0.46, { brightness: 1.21 }),
  unit('cicada', 0, -1, 0.879, 0.833, 0.644, 'timber', 22, 0.87, { brightness: 1.12 }),
  unit('saw', 0, -1, 1.08, 0.871, 0.844, 'timber', 44, 0.59, { brightness: 1.26 }),
  unit('centipede', 0, -1, 1.43, 1.09, 1.038, 'timber', -61, 0.94, {
    brightness: 1.15,
  }),
  unit('locust', 0, -1, 1.26, 1.134, 0.925, 'leaf', -58, 0.34, { brightness: 1.09 }),
  unit('stick', 0, -1, 1.231, 1.016, 0.887, 'leaf', 56, 0.55, { brightness: 1.23 }),
  unit('garden', 0, -1, 1.14, 0.841, 0.733, 'leaf', 52, 0.34, {}),
  unit('rhyothemis', 0, -1, 0.99, 0.893, 0.671, 'leaf', 16, 1.02, { brightness: 1.07 }),
  unit('joro', 0, -1, 1.36, 1.16, 0.937, 'web', 0, 0.5, { brightness: 1.1 }),
  unit('giantswallow', 0, -1, 1.31, 1.073, 0.967, 'flower', -22, 0.93, { brightness: 1.09 }),
  unit('giantwasp', 0, -1, 1.192, 1.024, 1.074, 'flower', 51, 0.63, { brightness: 1.09 }),
  unit('chafer', 0, -1, 1.277, 0.872, 0.911, 'timber', -46, 0.67, { brightness: 1.05 }),
]
// Centre lines, radial sightlines and the azimuth of the front pane are shared
// by the visitor's camera, ray picking, case fittings and the floor plan.
export function arrangeGarden(i, units) {
  const groups = [[], [], [], []]
  const assigned =
    i === 4
      ? {
          python: 0,
          chameleon: 0,
          tokay: 0,
          komodo: 1,
          tortoise: 1,
          cobra: 1,
          gecko: 2,
          flying: 2,
          poison: 2,
          fringe: 2,
          tigerfrog: 3,
          agama: 3,
          golden: 3,
        }
      : null
  for (const [k, unit] of units.entries()) {
    const n = assigned?.[unit.id] ?? Math.min(3, Math.floor((4 * k) / units.length))
    groups[n].push(unit)
  }
  const planted = i === 17 || i === 18
  const arrangements = [[89], [51, 125], [37, 91, 139], [32, 66, 107, 147], [28, 59, 92, 123, 151]]
  for (const [k, arc] of groups.entries()) {
    const origin = k > 1 ? 16.75 : -16.75,
      side = k % 2 === 0 ? -1 : 1
    for (const [n, s] of arc.entries()) {
      const a = (i === 4 && k === 1 ? [37, 89, 136] : arrangements[arc.length])[n]
      const angle = ((origin > 0 ? 180 - a : a) * Math.PI) / 180
      const u = -Math.cos(angle),
        w = side * Math.sin(angle)
      const r = s.w > 4 ? 10.9 : s.w > 2 ? 11.38 : 11.39 + 0.42 * Math.sin(k * 7.43 + n * 4.47 + i)
      const y = r + s.d * 0.5
      s.face = Math.atan2(-u, -w)
      s.x = origin + u * y
      s.z = w * y
      s.side = side
      s.view = [origin + u * (r - 2.48), w * (r - 2.48), 0]
      s.sign = s.x
      s.chamber = origin
    }
  }
  return units
}
for (const i of [4, 5, 17, 18]) arrangeGarden(i, cases[i])
