import { mmRelief, cornea } from './mini-surface.js'
import { bindParts, event, ramp, timing } from './mini-joints.js'
// Cornu aspersum. Authoring dimensions are in mm with a 32 mm shell.
import * as T from './three.module.min.js'
import { tools, V, PI, TAU, sides } from './form.js'

function bandedShell(F) {
  const map = F.texture(
    1088,
    576,
    (c, w, h) => {
      const { r, pick } = F
      const image = c.createImageData(w, h),
        data = image.data
      const sin = Math.sin,
        cos = Math.cos
      const sat = (x) => Math.max(0, Math.min(1, x))
      const field = new Float32Array(256 * 256)
      for (let i = 0; i < field.length; i++) field[i] = r(-1, 1)
      const sample = (i, j) => field[(i & 255) + (j & 255) * 256]
      const noise = (x, y) => {
        let a = Math.floor(x),
          b = Math.floor(y),
          u = x - a,
          v = y - b
        u = u * u * (3 - 2 * u)
        v = v * v * (3 - 2 * v)
        return (
          (sample(a, b) * (1 - u) + sample(a + 1, b) * u) * (1 - v) +
          (sample(a, b + 1) * (1 - u) + sample(a + 1, b + 1) * u) * v
        )
      }
      // Interrupted spiral bands cross the fine ribs left by growth at the lip.
      const bands = [
        [-0.224, 0.026],
        [-0.145, 0.031],
        [-0.081, 0.016],
        [0.016, 0.035],
        [0.099, 0.042],
        [0.182, 0.026],
      ]
      for (let j = 0; j < h; j++) {
        const v = 0.5 - j / h,
          bend = 0.048 * sin(TAU * v + 0.54) - 0.027 * cos(2 * TAU * v)
        for (let i = 0; i < w; i++) {
          const u = i / w
          const t = 2.53 * Math.log(0.056 + u) + bend
          const fine = noise(107 * t, 31 * v)
          const blot = noise(16 * t, 13 * v)
          const streak = noise(76 * t, 7 * v)
          const a = v + 0.0065 * noise(9 * t, 11 * v) + 0.0037 * noise(48 * t, 17 * v)
          let band = 0
          for (let n = 0; n < bands.length; n++) {
            const [b, w] = bands[n]
            band = Math.max(band, sat((w - Math.abs(a - b)) / 0.008 + 0.47 * blot + 0.23 * fine))
          }
          const rib = 0.31 * sin(t * 213 + 0.78 * fine + sin(t * 54)) + 0.15 * sin(t * 79 + 0.3 + blot)
          const age = sat((u - 0.08) * 2.1)
          const ink = sat(0.25 + 0.365 * band + 0.46 * blot + 0.19 * fine + 0.33 * streak + 0.18 * rib)
          const p = ink * (0.58 + 0.42 * age)
          const white = sat((u - 0.986) * 76) * 0.72
          const deep = (1 - white) * (1 - 0.36 * sat((Math.abs(v) - 0.29) * 6))
          const grain = F.r(-12, 12)
          const idx = 4 * (i + j * w)
          data[idx] = (228 - 170 * p) * deep + white * 252 + grain
          data[idx + 1] = (181 - 165 * p) * deep + white * 219 + grain
          data[idx + 2] = (105 - 94 * p) * deep + white * 171 + grain
          data[idx + 3] = 255
        }
      }
      c.putImageData(image, 0, 0)
      for (let j = 0; j < 785; j++) {
        const x = r(0, w)
        c.beginPath()
        c.moveTo(x, 0)
        for (let a = 0; a <= 30; a++) {
          let f = a / 30
          c.lineTo(x + 12 * Math.sin(TAU * f - 0.34) + 7 * Math.sin(f * TAU * 2) + r(-1.1, 1.1), f * h)
        }
        c.strokeStyle = pick(['#5b2b1817', '#fff8de37', '#fff6ad29', '#e6c19c26', '#48221526'])
        c.lineWidth = r(0.51, 1.64)
        c.stroke()
      }
    },
    false,
  )
  return F.mat(0xffffff, { map, bumpMap: map, bumpScale: 0.00017, roughness: 0.39, side: T.DoubleSide })
}

function snailSkin(F) {
  // Thin wet channels between uneven patches of skin.
  const map = F.texture(576, 312, (c, w, h) => {
    const random = F.random
    const dots = []
    const m = 86,
      n = 37
    for (let j = 0; j < n; j++) {
      const row = []
      for (let i = 0; i < m; i++) row.push([random() * 0.68 + 0.14, random() * 0.66 + 0.17, F.r(-13, 13)])
      dots.push(row)
    }
    const image = c.createImageData(w, h),
      p = image.data
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let u = (x * m) / w,
          v = (y * n) / h,
          ix = Math.floor(u),
          iy = Math.floor(v)
        let low = 1e3,
          second = 1e3,
          tint = 0
        for (let j = iy - 1; j <= iy + 1; j++)
          for (let i = ix - 1; i <= ix + 1; i++) {
            let [a, b, c] = dots[(j + n) % n][(i + m) % m]
            let d = (i + a - u) ** 2 + (j + b - v) ** 2
            if (d < low) {
              second = low
              low = d
              tint = c
            } else if (d < second) second = d
          }
        let cell = Math.min(1, (Math.sqrt(second) - Math.sqrt(low)) * 5.6)
        let light = -16 + cell * 38 - low * 19 + tint + F.r(-4, 4)
        let edge = 0.5 - 0.5 * Math.cos((TAU * y) / h)
        let k = (x + y * w) * 4
        p[k] = 142 + 46 * edge + light
        p[k + 1] = 111 + 59 * edge + light
        p[k + 2] = 82 + 66 * edge + light
        p[k + 3] = 255
      }
    c.putImageData(image, 0, 0)
  })
  return F.mat(0xfcfbef, { map, bumpMap: map, bumpScale: 0.00042, roughness: 0.352 })
}

function shell(F, base) {
  const coat = mmRelief(
    bandedShell(F),
    [0.426, 0.301, 0.359, 0.213],
    `
    float band=1.-smoothstep(.107,.341,lightness);
    pigment*=mix(vec3(1.,.948,.812),vec3(.813,.706,.513),band);
    raised*=.523;
  `,
    'shell',
  )
  const spire = F.group(base)
  const point = (u, v) => {
    const growth = 0.023 + 0.977 * u
    const turn = -0.74 - Math.log(growth) / 0.127
    const a = (v - 0.5) * TAU
    const rib = 0.092 * Math.sin(turn * 42 + Math.sin(a) * 1.17) + 0.031 * Math.sin(turn * 21 + a * 2.7)
    const lip = 0.44 * Math.exp(-Math.pow((u - 0.995) / 0.008, 2))
    const radius = (10.08 + (9.84 + rib + lip) * Math.cos(a)) * growth
    return [
      radius * Math.cos(turn),
      radius * Math.sin(turn),
      17.1 * (1 - growth) + (10.49 + lip) * Math.sin(a) * growth,
    ]
  }
  // Preserve extra turns at the apex without spending most triangles on the oldest shell.
  const path = (t) => 0.031 * t + 0.969 * Math.pow(t, 2.65)
  const g = F.surface(417, 72, (t, v) => point(path(t), v))
  let uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, path(uv.getX(i)))
  F.mesh(spire, g, coat)
  const lip = F.skin('#edcda7', 0.47, 0.00021)
  const inner = F.skin('#9b7350', 0.58, 0.00014)
  F.tube(
    spire,
    lip,
    Array.from({ length: 54 }, (_, i) => point(1, i / 53)),
    0.355,
    86,
    9,
  )

  const dish = F.surface(9, 50, (t, v) => {
    const p = point(1, v)
    const k = t * t
    const a = 9.73 * Math.cos(-0.74),
      b = 9.73 * Math.sin(-0.74)
    return [p[0] + (a - p[0]) * t + k * 0.9, p[1] + (b - p[1]) * t + k * 1.1, p[2] * (1 - t)]
  })
  inner.side = T.DoubleSide
  F.mesh(spire, dish, inner)
  F.ball(spire, lip, point(0, 0.45), 0.35, [], 10)
  spire.rotation.set(-0.27, -0.37, 0.324)
  spire.updateMatrix()

  const v = new V(),
    local = new T.Box3()
  for (let i = 0; i < g.attributes.position.count; i++) {
    v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(spire.matrix)
    local.expandByPoint(v)
  }
  const c = local.getCenter(new V()),
    d = local.getSize(new V())
  const scale = 32 / Math.max(d.x, d.y)
  spire.scale.setScalar(scale)
  spire.position.set(-3.56 - c.x * scale, 1.61 - local.min.y * scale, -c.z * scale)
  return spire
}

export function gardenSnail(pivot, size) {
  const F = tools(3384),
    { group, loft, surface, mesh, tube, ball, skin } = F
  const home = group(pivot)
  home.scale.setScalar(size / 32)
  const root = group(home, [0, 0, 0], [0, -PI / 2, 0])
  const neck = group(root)
  const body = group(root),
    heads = []
  const moist = mmRelief(
    snailSkin(F),
    [0.419, 0.546, 0.433, 0.192],
    `
    float collar=1.-smoothstep(.91,2.1,abs(place.y-5.3-.17*place.x));
    float flank=smoothstep(.376,.86,abs(place.z)*.17);
    pigment*=1.-.43*collar*flank;
    pigment*=.716+.161*cell.b;
    raised+=lightness*.455;
  `,
    'snail',
  )
  const pale = skin('#ab977a', 0.41, 0.00015)
  const grey = skin('#86796b', 0.35, 0.00015)
  const pitch = skin('#181516', 0.22, 0.000074)
  const eye = skin('#4b4134', 0.31, 0.0001)
  mmRelief(
    pale,
    [0.682, 0.392, 0.389, 0.136],
    `
    float ripple=sin(place.x*7.846+2.464*place.y+.516*sin(place.y*2.+place.x*2.243));
    raised+=ripple*.118;
    pigment*=.768+.065*ripple+.234*fleck;
  `,
    'foot',
  )
  mmRelief(grey, [0.25, 0.586, 0.404, 0.17])
  cornea(pitch)
  const spire = shell(F, root)
  ball(body, moist, [-2, 8.9, 0], [11.65, 8.78, 7.9], [0, 0.16, 0.13], 24)
  const radial = (t) => Math.pow(Math.max(0, Math.sin(t * PI)), 0.42)
  const plan = (t) => radial(t) * (0.22 + 7.9 * Math.pow(t, 0.46))
  const soft = surface(
    183,
    51,
    (t, u) => {
      const a = u * TAU
      let wave = 0.111 * Math.sin(t * 117 + 0.44 * Math.cos(a)) + 0.15 * Math.sin(t * 36 + 1.17)
      let width = plan(t) * (1.4 - 0.35 * t)
      return [
        -33.3 + t * 61.86,
        0.093 + (1 + Math.cos(a)) * (1.388 + t * 0.135 + 0.126 * Math.sin(t * 143.77)) * radial(t),
        Math.sin(a) * (width + wave),
      ]
    },
    true,
  )
  mesh(body, soft, pale)
  loft(
    body,
    moist,
    [
      [-33.28, 0.65, 0, 0.19, 0.16],
      [-30.1, 1.58, 0, 1.12, 2.76],
      [-24, 2.37, 0, 1.69, 4.68],
      [-16, 3.49, 0, 2.77, 5.79],
      [-9.4, 4.58, 0, 3.69, 6.28],
      [-1, 6.14, 0, 5.03, 7.5],
      [7.81, 6.42, 0, 5.33, 7.33],
      [13.42, 6.53, 0, 5.42, 6.71],
      [18.72, 6.84, 0, 5.63, 6.37],
      [23.58, 7.42, 0, 5.29, 5.92],
      [26.1, 7.35, 0, 4.71, 5.32],
      [28.19, 7.13, 0, 3.26, 3.8],
      [29.07, 6.82, 0, 0.24, 0.17],
    ],
    77,
    45,
  )
  for (const s of sides) {
    const seam = Array.from({ length: 49 }, (_, j) => {
      let t = j / 48
      return [-33.25 + t * 61.81, 0.88 + radial(t) * 0.83, s * plan(t) * (1.37 - 0.34 * t)]
    })
    tube(body, pale, seam, (t) => 0.24 * radial(t) + 0.04, 64, 6)
    // The mantle laps the opening. Below it a shallow groove separates
    // the flexible foot fringe from the more coarsely tuberculate neck.
    const furrow = seam.map(([x, y, z], i) => [x, y + 0.412, z + s * (0.063 + 0.087 * Math.sin(i * 1.78))])
    tube(body, grey, furrow, (t) => 0.116 * radial(t) + 0.031, 92, 7)
    tube(
      body,
      moist,
      [
        [3.64, 6.1, s * 5.511],
        [7.68, 6.765, s * 6.834],
        [10.49, 9.096, s * 6.232],
        [10.87, 11.31, s * 4.86],
        [10.64, 12.67, s * 2.63],
        [10.433, 13.114, 0],
      ],
      (t) => 0.467 + 0.549 * Math.sin(PI * t),
      41,
      11,
    )
    const upper = group(neck, [24.8, 10.46, s * 3.03])
    const lower = group(neck, [26.4, 7.74, s * 3.33])
    const target = [7.14 + s * 0.35, 8.37 - s * 1.16, s * 7.72]
    const stalk = tube(
      upper,
      grey,
      [[0, 0, 0], [1.48, 2.13, s * 1.58], [4.15, 5.22, s * 3.77], target],
      (u) => 1.179 - 0.811 * Math.sin(u * 1.834) + 0.149 * u ** 4,
      23,
      12,
    )
    const tip = group(upper)
    ball(tip, eye, target, [0.66, 0.69, 0.62], [], 17)
    ball(tip, pitch, [target[0] + 0.314, target[1] + 0.316, target[2] + s * 0.176], 0.39, [], 15)
    ball(tip, 0xe9e9da, [target[0] + 0.52, target[1] + 0.58, target[2] + s * 0.33], 0.105, [], 8)
    tube(
      lower,
      grey,
      [
        [0, 0, 0],
        [2.44, 0.34, s * 1.96],
        [5.74, -1.61, s * 3.27],
      ],
      (u) => 0.76 - 0.47 * u,
      15,
      10,
    )
    ball(lower, grey, [5.74, -1.61, s * 3.27], 0.375, [], 12)
    heads.push({ upper, lower, s, stalk, tip, reach: new V(...target) })
  }
  // Opening into the mantle cavity below the right side of the shell.
  ball(body, pale, [11.5, 8.54, 6.38], [1.81, 1.44, 0.55], [0, 0.11, 0.21], 16)
  ball(body, eye, [11.56, 8.5, 6.69], [1.14, 0.662, 0.463], [0, 0.11, 0.286], 24)
  tube(
    body,
    pale,
    [
      [10.66, 8.77, 6.85],
      [11.523, 9.121, 6.999],
      [12.68, 8.98, 6.698],
    ],
    0.182,
    17,
    7,
  )
  const mouth = skin('#564636', 0.488, 0.00013)
  tube(
    body,
    mouth,
    [
      [27.673, 5.739, -2.61],
      [28.719, 5.46, 0],
      [27.673, 5.739, 2.61],
    ],
    0.193,
    27,
    9,
  )
  F.combine(body)
  neck.matrixAutoUpdate = false
  const rest = spire.position.clone()
  const pose = bindParts(root, body, (j) => {
    const lead = j([13, 5, 0], (x) => ramp(8, 22, x))
    // Consecutive zones of the foot press forward under a stationary shell.
    const foot = []
    for (let i = 0; i < 6; i++) {
      const centre = -27 + 8 * i
      foot.push(j([centre, 0, 0], (x, y) => ramp(9, 1, Math.abs(x - centre)) * ramp(4, 0.9, y)))
    }
    return (t) => {
      const u = timing(t, 29.3)
      const reach = event(u, 0.63, 4.52, 2.18, 5.39)
      const test = event(u, 14.61, 3.83, 1.96, 5.72)
      lead(0, 0.098 * reach - 0.134 * test, 0.043 * reach, 1.68 * reach + 0.71 * test)
      neck.matrix.copy(lead.matrix)
      neck.matrixWorldNeedsUpdate = true
      spire.position.x = rest.x + 0.27 * event(u, 4.5, 4.11, 1.21, 4.91)
      for (let i = 0; i < foot.length; i++) {
        const w = Math.sin(2.62 * t - i * 1.63)
        foot[i](0, 0, 0, 0.24 * w * (reach + test), 0.061 * (1 + w) * (reach + test))
      }
      for (const { upper, lower, s, stalk, tip, reach: axis } of heads) {
        const withdraw = event(u, s < 0 ? 6.24 : 18.47, 0.74, 1.31, 3.67)
        upper.rotation.z = 0.127 * Math.sin(0.778 * t + s * 1.18) + 0.154 * withdraw
        upper.rotation.y = 0.126 * Math.sin(0.644 * t + s * 0.91) - s * 0.112 * reach
        lower.rotation.y = 0.18 * Math.sin(t * 0.89 + s * 1.75)
        lower.rotation.z = -0.146 * reach + 0.108 * Math.cos(t * 1.24 + s * 2.19)
        // Retract the stalk, keeping the terminal eye at its original diameter.
        stalk.scale.setScalar(1 - 0.48 * withdraw)
        tip.position.copy(axis).multiplyScalar(-0.48 * withdraw)
      }
    }
  })
  return {
    body: home,
    w: size * 0.68,
    h: size * 0.816,
    d: size * 2.116,
    play(dt, t) {
      pose(t)
    },
  }
}
