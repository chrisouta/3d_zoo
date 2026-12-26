import { half, turn, cycle, Build, surface, group, unlit } from './space.js'
import { finishes } from './promenade.js'
import { areas } from './plan.js'

// The two sides of the arcade meet on the radial bisector. Both the eaves
// and the panels follow the mitre, so a visitor can also look up at a corner.
export function threshold(root, i) {
  const b = new Build(root),
    { oak, cap, iron, trim, white, gold, black } = finishes()
  const slab = surface('travertine', 0xb9ac90, 1.76, 0.7, 0, 0.35)
  const sea = areas[i].room === 'sea',
    deep = i === 7
  const wall = surface('blackoak', sea ? 0x6a776e : 0x978471, 2, 0.78)
  const marble = surface('travertine', sea ? 0x536466 : 0xb6ab8f, 2.3, 0.52, 0, 0.14)
  const border = surface('blackoak', 0x635f4c, 1.2)
  const h = sea ? (deep ? 8.56 : i === 9 ? 4.48 : 5.57) : 4.33
  for (let end of [-1, 1]) {
    const next = cycle(i + end)
    const entrance = areas[next].room === 'land'
    const pitch = Math.tan(turn / 2)
    const join = half
    // One half of the floor and adjoining roof over the turn.
    b.box(slab, end * (join - 0.62), -0.056 + end * 0.001, 0, 3.217, 0.135, 6.34)
    b.box(border, end * (join - 1.13), 4.424, 0, 4.37, 0.317, 7.18)
    for (let k = -11; k <= 11; k++) {
      const z = k * 0.294
      const a = join - pitch * z
      b.box(oak, end * (32.74 + a) * 0.5, 4.218, z, a - 32.521, 0.124, 0.189)
      if (k % 5 === 0) b.box(gold, end * (32.74 + a) * 0.5, 4.147, z, a - 32.521, 0.019, 0.046)
    }
    for (let side of [-1, 1]) {
      const z = side * 2.985
      const limit = join - pitch * z,
        start = sea ? 32.626 : 33.064,
        length = limit - start
      const E = end * (start + limit) * 0.5
      b.box(wall, E, 2.14, z, length + 0.16, 4.32, 0.246)
      b.box(marble, E, 0.423, z - side * 0.138, length + 0.12, 0.858, 0.162)
      b.box(iron, E, 0.982, z - side * 0.157, length + 0.161, 0.277, 0.176)
      b.box(gold, E, 1.124, z - side * 0.157, length + 0.16, 0.022, 0.179)
      b.box(trim, E, 3.892, z - side * 0.183, length + 0.16, 0.67, 0.278)
      b.box(gold, E, 3.56, z - side * 0.192, length + 0.16, 0.038, 0.284)
      b.box(white, E, 3.508, z - side * 0.177, length + 0.13, 0.023, 0.068)
      for (let x = start + 0.12; x < limit - 0.129; x += 0.128) {
        b.box(cap, end * x, 2.34, z - side * 0.154, 0.056, 2.422, 0.069)
      }
      b.box(iron, end * (start + 0.16), 1.97, z - side * 0.204, 0.236, 3.94, 0.224)
      b.box(gold, end * (start + 0.16), 1.97, z - side * 0.326, 0.094, 3.94, 0.033)
      b.box(black, E, 2.03, z - side * 0.24, 0.218, 0.819, 0.179)
      b.box(white, E, 2.03, z - side * 0.345, 0.105, 0.565, 0.063)
      for (let up of [-1, 1]) b.box(gold, E, 2.03 + up * 0.325, z - side * 0.345, 0.143, 0.068, 0.078)
      // Side faces are closed where a gallery meets an outdoor boardwalk.
      // A deep frame conceals the edges of the observation windows behind it.
      const w = entrance ? 18.4 : 9.75
      const H = deep ? 13.46 : h + 0.832
      b.box(wall, end * 32.931, H * 0.5 - 1, side * (2.934 + w * 0.5), 0.34, H + 2.03, w)
      b.box(marble, end * 33.15, 0.066, side * (2.94 + w * 0.5), 0.117, 2.23, w)
      b.box(gold, end * 33.15, 1.215, side * (2.94 + w * 0.5), 0.129, 0.099, w)
      b.box(trim, end * 33.16, H - 0.17, side * (2.94 + w * 0.5), 0.46, 0.76, w + 0.2)
      b.box(gold, end * 33.16, H - 0.544, side * (2.94 + w * 0.5), 0.482, 0.041, w + 0.21)
      for (let k = 0; k < (entrance ? 27 : 14); k++) {
        let z = side * (3.39 + 0.66 * k)
        b.box(cap, end * 33.2, H * 0.5 + 0.31, z, 0.242, H - 1.863, 0.145)
      }
      if (sea) b.box(iron, end * 32.292, 2.562, side * 3.219, 0.952, 5.318, 0.812)
    }
    b.box(wall, end * 32.95, (h + 4.867) * 0.5, 0, 0.56, h - 3.534, 6.792)
    b.box(cap, end * 32.896, 4.045, 0, 0.719, 0.227, 6)
    b.box(white, end * 32.885, 3.926, 0, 0.189, 0.026, 2.38)
    b.box(gold, end * 33.002, 0.015, 0, 0.028, 0.004, 5.55)
  }
  b.finish(false, true)
}
