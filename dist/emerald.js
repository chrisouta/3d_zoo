import { mmRelief, cornea } from './mini-surface.js'
import { bindParts, event, ramp, timing } from './mini-joints.js'
import { eyelids } from './mini-frogs.js'
// Agalychnis callidryas, alert on a wet leaf. The profile measures 60 mm snout to vent.
import * as T from './three.module.min.js'
import { tools, PI, TAU, V, sides } from './form.js'

function frogSkin(F) {
  const map = F.texture(1152, 768, (c, w, h) => {
    const fill = c.createLinearGradient(0, 0, w, 0)
    fill.addColorStop(0, '#55992b')
    fill.addColorStop(0.39, '#7db539')
    fill.addColorStop(0.77, '#87b83b')
    fill.addColorStop(1, '#a7c54e')
    c.fillStyle = fill
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 4600; i++) {
      const p = F.r(1, 8)
      F.oval(
        c,
        F.r(0, w),
        F.r(0, h),
        p,
        p * 0.74,
        F.pick(['#f0e85d1b', '#35682317', '#8fcd6a25', '#1a4c1620']),
        F.r(-3, 3),
      )
    }
    for (let s of sides) {
      c.save()
      c.translate(0, h / 2)
      c.scale(1, s)
      c.beginPath()
      c.moveTo(58, 349)
      c.bezierCurveTo(123, 264, 243, 236, 373, 250)
      c.bezierCurveTo(440, 263, 515, 239, 587, 279)
      c.lineTo(628, 390)
      c.lineTo(48, 390)
      c.closePath()
      c.strokeStyle = '#e3e596'
      c.lineWidth = 15
      c.stroke()
      c.clip()
      const flank = c.createLinearGradient(0, 225, 0, 384)
      flank.addColorStop(0, '#204ba8')
      flank.addColorStop(0.41, '#164ba1')
      flank.addColorStop(1, '#1870bd')
      c.fillStyle = flank
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 6; i++) {
        const start = 111 + i * 93 + F.r(-7, 7)
        const foot = start - 25 + F.r(-18, 18)
        const span = F.r(19, 33)
        c.beginPath()
        c.moveTo(start - span * 1.3, 218)
        c.bezierCurveTo(start + span, 254, foot - span * 0.75, 299, foot - 5, 327)
        c.bezierCurveTo(foot + 10, 358, foot - span, 362, foot - span, 397)
        c.lineTo(foot + 1.4 * span, 395)
        c.bezierCurveTo(foot + 36, 340, foot + 3, 368, foot + 23, 309)
        c.bezierCurveTo(start + 16, 286, start + span, 241, start + span, 230)
        c.closePath()
        c.fillStyle = F.pick(['#f4de74', '#ecdd6c', '#f3ed98'])
        c.fill()
      }
      c.restore()
    }
    for (let i = 0; i < 6; i++) {
      let x = F.r(175, 731),
        y = F.r(204, 532)
      F.oval(c, x, y, F.r(1.8, 3.4), F.r(2, 4), '#f3fbd9')
    }
    F.grain(c, w, h, 16)
  })
  return F.mat(0xffffff, { map, roughness: 0.43, bumpMap: F.noise, bumpScale: 0.00017 })
}

function frogIris(F) {
  const map = F.texture(
    320,
    320,
    (c, w, h) => {
      c.fillStyle = '#da3515'
      c.fillRect(0, 0, w, h)
      const r = F.r
      c.translate(160, 160)
      for (let i = 0; i < 2060; i++) {
        c.save()
        c.rotate(r(-PI, PI))
        c.fillStyle = F.pick(['#be211488', '#ffa12294', '#72090944', '#f4370d94', '#fa5d1b9a'])
        c.fillRect(r(13, 158), r(-2, 2), r(14, 59), r(0.6, 3.7))
        c.restore()
      }
      let shadow = c.createRadialGradient(0, 0, 66, 0, 0, 161)
      shadow.addColorStop(0, '#fe281540')
      shadow.addColorStop(0.67, '#81141123')
      shadow.addColorStop(0.93, '#6b0e04db')
      shadow.addColorStop(1, '#132114')
      c.fillStyle = shadow
      c.fillRect(-160, -160, 320, 320)
      F.grain(c, w, h, 15)
    },
    false,
  )
  return new T.MeshStandardMaterial({ map, roughness: 0.215 })
}

export function redEye(pivot, size) {
  const F = tools(32077)
  const { group, surface, mesh, mat, skin, ball, tube } = F
  const home = group(pivot)
  home.scale.setScalar(size / 60)
  const stance = group(home, [0, 0, 0], [0, -PI / 2, 0])
  const head = group(stance)
  const green = skin('#84b33c', 0.47, 0.00017)
  const lime = skin('#91c542', 0.46, 0.00018)
  const belly = skin('#e9ecd2', 0.57, 0.00021)
  const limbMap = F.texture(
    384,
    256,
    (c, w, h) => {
      const shade = c.createLinearGradient(0, 0, 0, h)
      shade.addColorStop(0, '#8fc641')
      shade.addColorStop(0.4, '#94c844')
      shade.addColorStop(0.56, '#b4d754')
      shade.addColorStop(0.585, '#aacb66')
      shade.addColorStop(0.625, '#2d79bd')
      shade.addColorStop(0.77, '#2156a5')
      shade.addColorStop(1, '#1c4f9e')
      c.fillStyle = shade
      c.fillRect(0, 0, w, h)
      F.grain(c, w, h, 12)
    },
    false,
  )
  const stripe = mat(0xffffff, { map: limbMap, roughness: 0.46, bumpMap: F.noise, bumpScale: 0.00013 })
  function leg(path, width, drop) {
    const shape = tube(stance, stripe, path, width, 27, 18)
    const { normal, uv } = shape.geometry.attributes
    for (let i = 0; i < uv.count; i++) {
      let t = uv.getX(i)
      let v = 0.412 + 0.347 * normal.getY(i) + drop + 0.115 * Math.pow(Math.abs(t * 2 - 1), 4)
      uv.setY(i, v)
    }
  }
  const orange = skin('#ee701a', 0.52, 0.00012)
  const disc = skin('#ef5515', 0.42, 0.00017)
  const golden = skin('#dbb83f', 0.45, 0.00015)
  const moss = mat('#3c6e24', { roughness: 0.43 })
  const dark = mat('#0c100d', { roughness: 0.23 })
  const iris = cornea(frogIris(F))
  cornea(dark)
  const face = frogSkin(F)
  for (const mat of [green, lime, stripe, face]) {
    mmRelief(
      mat,
      [0.483, 0.335, 0.436, 0.229],
      `
      float tint=smoothstep(.023,.126,pigment.g-pigment.b);
      float vein=sin(place.z*.71+sin(place.x*.29)*1.473+place.y*.36);
      float moss=.396+.57*fleck+.3*vein;
      vec3 green=pigment*mix(vec3(.382,.458,.249),vec3(.695,.812,.638),moss);
      float spot=smoothstep(.878,.937,cell.b)*smoothstep(.61,.864,cell.r);
      pigment=mix(pigment*.792,green,tint);
      pigment*=1.-.42*spot*tint;
      raised+=spot*.34;
    `,
      'red-eye',
    )
  }
  for (const mat of [orange, golden, disc]) mmRelief(mat, [0.281, 0.267, 0.391, 0.239])
  mmRelief(
    belly,
    [0.638, 0.58, 0.497, 0.103],
    `
    pigment=mix(pigment,vec3(.358,.376,.234),.412+.142*fleck);
    raised+=cell.r*cell.b*.45;
  `,
    'throat',
  )
  const rows = [
    [-30, 7.5, 0.33, 0.4],
    [-27.8, 8.6, 4.5, 6.7],
    [-22, 10.45, 6.7, 8.92],
    [-15, 12.6, 8.25, 10.55],
    [-8, 14.3, 9.62, 11.48],
    [0, 16.45, 9.87, 11.78],
    [7, 18.8, 9.01, 12.16],
    [12.94, 20.2, 8.39, 13.03],
    [17.4, 21.2, 8.36, 12.83],
    [22.38, 21.83, 7.05, 11.72],
    [26.1, 21.93, 5.62, 9.36],
    [28.84, 21.79, 3.46, 6.27],
    [30, 21.52, 0.08, 0.18],
  ]
  const axis = new T.CatmullRomCurve3(rows.map(([x, y]) => new V(x, y, 0)))
  const radii = new T.CatmullRomCurve3(rows.map((r, j) => new V(r[2], r[3], j * 4)))
  const edge = (t) => 1.92 + 0.24 * Math.cos((t - 0.28) * TAU) - 0.09 * Math.sin(19 * t)
  const profile = (t, a) => {
    let p = axis.getPoint(t),
      r = radii.getPoint(t)
    return [p.x, p.y + r.x * Math.cos(a), r.y * Math.sin(a)]
  }
  mesh(
    head,
    surface(77, 56, (t, u) => profile(t, (u * 2 - 1) * edge(t)), true),
    face,
  )
  mesh(
    head,
    surface(55, 30, (t, u) => profile(t, edge(t) + u * (TAU - 2 * edge(t))), true),
    belly,
  )
  const globes = []
  const trim = mmRelief(mat('#84a134'), [0.446, 0.235, 0.432, 0.154])
  // A low temporal ridge runs backward from each eye over the ear.

  for (let s of sides) {
    tube(
      head,
      belly,
      Array.from({ length: 30 }, (_, i) => profile(i / 29, s * edge(i / 29))),
      (u) => 0.18 + 0.34 * (1 - u),
      37,
      7,
    )
    let line = Array.from({ length: 21 }, (_, i) => {
      let t = 0.538 + (0.462 * i) / 20
      let p = profile(t, s * (edge(t) - 0.05))
      p[2] += 0.07 * s
      return p
    })
    tube(head, moss, line, 0.095, 32, 7)
    tube(
      head,
      trim,
      Array.from({ length: 14 }, (_, j) =>
        profile(0.479 + j * 0.0171, s * (1.269 + 0.053 * Math.sin(j * 0.47))),
      ),
      (u) => 0.162 + 0.372 * u,
      21,
      8,
    )
    let eye = group(head, [18.83, 25.25, 10.07 * s], [-0.037, s === 1 ? 0.56 : PI - 0.56, 0])
    ball(eye, green, [0, -0.31, -0.73], [6.13, 6.17, 4.54], [], 28)
    ball(eye, moss, [0, 0.06, 0.58], [5.107, 5.011, 4.132], [], 24)
    tube(
      eye,
      trim,
      [
        [-5.21, 0.412, 1.393],
        [-3.74, 3.737, 1.491],
        [0.07, 5.113, 1.708],
        [3.56, 4.07, 1.52],
        [5.169, 0.375, 1.448],
      ],
      0.516,
      28,
      8,
    )
    let globe = group(eye, [0, 0.163, 3.257])
    globes.push(globe)
    globe.scale.set(0.963, 0.959, 1.017)
    const lens = surface(17, 42, (u, t) => [
      4.41 * u * Math.cos(t * TAU),
      4.37 * u * Math.sin(t * TAU),
      2.61 - 2.54 * u * u,
    ])
    const uv = lens.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      let a = uv.getX(i) * 0.5,
        t = uv.getY(i) * TAU
      uv.setXY(i, 0.5 + a * Math.cos(t), 0.5 + a * Math.sin(t))
    }
    mesh(globe, lens, iris)
    const pupil = surface(9, 32, (u, t) => {
      let p = 0.83 * u * Math.cos(t * TAU),
        q = 3.72 * u * Math.sin(t * TAU)
      return [p, q, 2.675 - 0.132 * (p * p + q * q)]
    })
    mesh(globe, pupil, dark)
    ball(head, green, [26.42, 25.52, 6.78 * s], [1.26, 0.84, 1.02], [], 14)
    ball(head, moss, [26.89, 25.89, 7.11 * s], [0.74, 0.47, 0.61], [], 12)
    ball(head, dark, [27.12, 26.03, 7.28 * s], [0.459, 0.315, 0.42], [], 12)
    const hip = [-23.5, 9.28, 6.43 * s]
    const knee = [-4.81, 9.43, 15.433 * s]
    const heel = [-29.47, 5.18, 16.65 * s]
    leg([hip, [-15.34, 10.71, 12.65 * s], knee], (u) => 4.32 + 0.988 * Math.sin(u * PI), -0.081)
    ball(stance, lime, knee, [4.219, 4.27, 4.287], [], 20)
    leg(
      [knee, [-11.49, 6.52, 17.74 * s], [-23.72, 4.67, 18.631 * s], heel],
      (u) => 3.88 - u * 1.43 + 0.96 * Math.sin(PI * u),
      0.052,
    )
    ball(stance, lime, heel, [2.81, 2.94, 2.77], [], 16)
    tube(
      stance,
      golden,
      [heel, [-23, 3.41, 15.92 * s], [-15.48, 1.85, 14.82 * s]],
      (u) => 2.53 - u * 0.98,
      17,
      13,
    )
    const foot = [-15.48, 1.85, 14.82 * s]
    ball(stance, orange, foot, [2.89, 1.54, 2.32], [], 14)
    for (let [i, [x, z]] of [
      [-10.8, 9.1],
      [-7.94, 11.51],
      [-6.88, 14.9],
      [-7.85, 18.3],
      [-10.4, 21.16],
    ].entries()) {
      const end = [x, 0.85, z * s]
      tube(
        stance,
        orange,
        [foot, [-13.46, 1.32, (12.8 + i * 1.17) * s], [(x - 12) * 0.54, 0.92, (z + 14.82) * 0.5 * s], end],
        (u) => 0.81 - u * 0.23,
        10,
        7,
      )
      ball(stance, disc, end, [1.32, 0.72, 1.09], [], 10)
    }
    const upper = [8.18, 16.68, 8.57 * s]
    const elbow = [3.51, 10.08, (16.22 + s * 0.83) * s]
    const wrist = [12.31 + s * 1.65, 2.23, (16.67 - s * 0.82) * s]
    tube(
      stance,
      belly,
      [upper, [5.26, 13.64, 13.037 * s], elbow],
      (u) => 3.014 + 0.281 * Math.sin(PI * u),
      18,
      13,
    )
    tube(stance, green, [upper, [4.76, 14.44, 13.4 * s], elbow], (u) => 3.2 + 0.39 * Math.sin(PI * u), 17, 14)
    ball(stance, lime, elbow, [3.3, 3.16, 3.13], [], 17)
    tube(
      stance,
      lime,
      [elbow, [6.41, 6.44, 18.09 * s], wrist],
      (u) => 3.17 - u * 1.53 + 0.42 * Math.sin(u * PI),
      21,
      13,
    )
    ball(stance, orange, wrist, [2.71, 1.72, 2.53], [], 15)
    for (let [i, [x, z]] of [
      [17.64, 10.46],
      [23.47, 14.83],
      [21.28, 20.41],
      [16.92, 24.37],
    ].entries()) {
      const end = [x + s * 1.43, 1, z * s]
      tube(
        stance,
        orange,
        [
          wrist,
          [wrist[0] + 2.15, 1.42, (15.28 + i * 1.14) * s],
          [(end[0] + wrist[0]) * 0.5, 1.24, (end[2] + wrist[2]) * 0.5],
          end,
        ],
        (u) => 1.019 - u * 0.478 + 0.141 * Math.sin(PI * u * 3),
        13,
        9,
      )
      const pad = [end[0], 0.49, end[2]]
      ball(stance, orange, pad, [1.587, 0.476, 1.394], [], 16)
      ball(stance, disc, end, [1.599, 0.85, 1.453], [], 22)
    }
  }
  const close = eyelids(F, globes, 4.59, 2.973, 0.225, '#76a543')
  F.combine(head, (o) => globes.includes(o))
  F.combine(stance, (o) => o === head)
  const pose = bindParts(stance, head, (j) => {
    const neck = j([2, 16, 0], (x) => ramp(-8, 12, x))
    const throat = j(
      [16, 17, 0],
      (x, y, z) => ramp(2, 15, x) * ramp(29, 22, x) * ramp(21, 16, y) * ramp(11, 5, Math.abs(z)),
      neck,
    )
    return (t) => {
      const u = timing(t, 14.57)
      const listen = event(u, 0.39, 0.86, 1.31, 1.03)
      const turn = event(u, 5.71, 0.56, 2.17, 1.48)
      neck(-0.037 * listen, -0.126 * listen + 0.094 * turn, 0.063 * listen - 0.041 * turn)
      const gulp = 0.87 * event(u, 3.54, 0.21, 0.16, 0.29) + 0.73 * event(u, 9.43, 0.17, 0.12, 0.34)
      throat(0, 0, 0, 0, -gulp - 0.46 * (0.5 + 0.5 * Math.sin(5.33 * t)) ** 2)
      close(event(u, 3.48, 0.117, 0.127, 0.185) + event(u, 11.38, 0.13, 0.052, 0.171))
    }
  })
  return {
    body: home,
    w: size * 0.858,
    h: size * 0.517,
    d: size * 1.04,
    play(dt, t) {
      pose(t)
    },
  }
}
