import { mmRelief } from './mini-surface.js'
import { lensEye } from './mini-forms.js'
import { bindParts, event, ramp, timing } from './mini-joints.js'
import * as T from './three.module.min.js'
import { sides, V, PI, TAU } from './form.js'

function spots(F, section) {
  let scales = F.texture(1024, 512, (c, W, H) => {
    c.fillStyle = section === 'tail' ? '#dab78d' : '#d99531'
    c.fillRect(0, 0, W, H)
    const grad = c.createLinearGradient(0, 0, 0, H)
    grad.addColorStop(0, '#ffe76599')
    grad.addColorStop(0.24, '#ffe25111')
    grad.addColorStop(0.42, '#fff0bfef')
    grad.addColorStop(0.57, '#fff0bff8')
    grad.addColorStop(0.82, '#ffe89122')
    grad.addColorStop(1, '#ffe26399')
    c.fillStyle = grad
    c.fillRect(0, 0, W, H)
    if (section === 'tail') {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = F.pick(['#49382c', '#45312b', '#564030'])
        c.beginPath()
        for (let y = 0; y <= H; y += 3) c.lineTo(i * 136 + 13 * Math.cos(y * 0.041), y)
        for (let y = H; y >= 0; y -= 3) c.lineTo(i * 136 + (21 + i * 4) + 9 * Math.cos(y * 0.047), y)
        c.closePath()
        c.fill()
      }
    }
    for (let j = 0; j < 185; j++) {
      let x = F.r(7, 1016),
        y = F.r(0, H)
      let h = F.r(6, 18),
        w = h * (section === 'head' ? 1.83 : 1.17)
      if (y > 167 && y < 342) continue
      let col = F.pick(['#512f24', '#382124', '#372622', '#1b191c', '#433028'])
      let a = F.r(-0.33, 0.33)
      F.oval(c, x, y, w, h, col, a)
      F.oval(c, x + w * 0.53, y - 0.56 * h, w * 0.51, h * 0.61, col, a)
    }
    for (let j = 0; j < 3200; j++) {
      let x = F.r(0, W),
        y = F.r(0, H),
        s = F.r(0.8, 4.5)
      F.oval(c, x, y, s * 1.34, s, '#3e231638')
      F.oval(c, x - 1, y - 1.8, s * 1.11, s * 0.75, '#fffaca52')
    }
    F.grain(c, W, H, 14)
  })
  const skin = new T.MeshStandardMaterial({ map: scales })
  return mmRelief(
    skin,
    [section === 'head' ? 0.837 : 1.027, 0.722, 0.578, 0.085],
    `
    float rosette=smoothstep(.167,.39,pigment.r-pigment.b);
    pigment*=mix(vec3(.636,.679,.801),vec3(1.023,.912,.779),rosette);
    pigment*=1.+.281*fleck;
    raised+=.16*smoothstep(.69,.764,cell.b)*cell.r;
  `,
    'leopard',
  )
}

// Shape the dorsal tubercles in the same UV grid as the patches of colour.
// Unequal spacing and a soft base prevent rows of detached spheres when
// the tail flexes, and the cream belly stays smooth.
function tubercles(mesh, rows, columns, tail) {
  const g = mesh.geometry,
    p = g.attributes.position
  const normal = g.attributes.normal
  for (let i = 0; i <= rows; i++) {
    const u = i / rows
    const bands = tail ? 29 : 19
    for (let j = 0; j <= columns; j++) {
      const index = i * (columns + 1) + j,
        angle = (TAU * j) / columns
      const step = Math.sin(angle * (tail ? 5 : 7) + 0.283 * Math.sin(16 * u))
      const phase = bands * PI * u + 0.302 * Math.cos(23 * u) + 0.62 * Math.sin(3 * angle)
      const ridge = 1 - Math.sin(phase) ** 2
      const weight = ramp(-0.32, 0.29, Math.cos(angle)) * ramp(0, 0.224, u) * ramp(1, 0.926, u)
      const elevation = (0.648 * ridge ** 1.45 * (1 - step * step) ** 2 + (tail ? 0.249 * ridge : 0)) * weight
      p.setXYZ(
        index,
        p.getX(index) + elevation * normal.getX(index),
        p.getY(index) + elevation * normal.getY(index),
        p.getZ(index) + elevation * normal.getZ(index),
      )
    }
  }
  g.computeVertexNormals()
}

export function gecko(parent, F) {
  let { ball, loft, skin, group, tube, taper, combine } = F
  const root = group(parent)
  const body = spots(F, 'body'),
    cream = skin('#fedc95'),
    tan = mmRelief(skin('#dca357'), [0.782, 0.58, 0.624, 0.057])
  const limb = mmRelief(
    new T.MeshStandardMaterial({ color: 0xe2a451 }),
    [0.827, 0.619, 0.599, 0.084],
    `
    float rosette=sin(place.x*1.41+sin(place.z*1.17))+cos(place.z*1.11+sin(place.y*.8));
    float edge=smoothstep(1.359,1.719,rosette+.372*fleck);
    float thigh=smoothstep(4.,15.,place.y);
    pigment=mix(vec3(.84,.594,.297),pigment,thigh);
    pigment=mix(pigment,vec3(.034,.018,.012),edge*thigh);
  `,
    'limb',
  )
  const back = loft(
    root,
    body,
    [
      [-37, 15, 0, 0.1, 0.1],
      [-30, 15, -0.9, 10, 12],
      [-18, 15, -1.3, 11, 14],
      [8, 16, -1.7, 15, 17.5],
      [27, 17, -1.2, 13.4, 15],
      [40, 18, 0, 10, 12.4],
      [51, 20, 0, 9, 10.7],
      [60, 21, 0, 3.7, 6],
    ],
    112,
    88,
  )
  tubercles(back, 112, 88, false)
  const tail = loft(
    root,
    spots(F, 'tail'),
    [
      [-139, -5.14, 29, 0.53, 0.6],
      [-129, -0.473, 24, 3.37, 3.76],
      [-113, 3.57, 12, 6.54, 7.6],
      [-94, 7.62, 4, 9, 11.2],
      [-70, 11.15, -4, 11.6, 13],
      [-51, 13.71, -6, 9.4, 10.8],
      [-34, 14, 0, 6.58, 6.8],
      [-23, 14.77, -0.5, 9, 9.4],
    ],
    142,
    68,
  )
  tubercles(tail, 142, 68, true)
  for (let s of sides) {
    for (let e of sides) {
      let X = e > 0 ? 34 : -23,
        hip = [X, 15, 10 * s],
        knee = [X - 12 * e, 10, 27 * s],
        ankle = [X + 3 * e, 4.8, 31 * s]
      ball(root, limb, hip, [8.5, 6.2, 8.5])
      ball(root, limb, knee, [5.16, 5.33, 6.12])
      tube(root, limb, [hip, [X - 6 * e, 14, 23 * s], knee], (u) => 6.49 - u * 1.15, 18, 18)
      tube(root, limb, [knee, [X - 7 * e, 6.79, 30 * s], ankle], (u) => 5.32 - u * 2.37, 18, 18)
      const foot = group(root, ankle, [0, e > 0 ? -s * 0.7 : -s * 1.75, 0])
      ball(foot, tan, [1.3, -1.51, 0], [4.86, 2.18, 4.48])
      for (let j = -2; j <= 2; j++) {
        let d = 15.273 - 1.947 * Math.abs(j) - j * e * 0.477
        tube(
          foot,
          cream,
          [
            [2, -1, j * 1.5],
            [6.41, -1.83, j * 3.06],
            [d, -3.2, j * 4.6],
          ],
          (u) => 1.36 - u * 0.79,
          10,
          8,
        )
        ball(foot, cream, [d - 0.337, -3.16, j * 4.6], [0.872, 0.747, 0.673], [], 12)
        tube(
          foot,
          '#845438',
          [
            [d - 0.17, -3.2, j * 4.6],
            [d + 0.716, -3.11, j * 4.63],
            [d + 1.23, -4.21, j * 4.68],
          ],
          (u) => 0.392 - 0.345 * u,
          7,
          7,
        )
      }
    }
  }
  const head = group(root, [47, 17, 0])
  loft(head, spots(F, 'head'), [
    [-6, 4, 0, 0.5, 0.54],
    [0, 4, 0, 9.42, 12],
    [7, 4, 0, 10.81, 16.1],
    [16, 3.79, 0, 10.17, 14.77],
    [23, 2.8, 0, 7.59, 11.2],
    [31.9, 0.35, 0, 5.14, 7.05],
    [34, 0, 0, 0.18, 0.22],
  ])
  loft(head, cream, [
    [-4, 1, 0, 3.54, 8.4],
    [2, -0.68, 0, 5.531, 12.516],
    [13, -1.62, 0, 5.39, 14.61],
    [23, -2.24, 0, 4.751, 11.27],
    [30, -2.179, 0, 3.213, 7.621],
    [33.938, -1.63, 0, 0.873, 0.53],
  ])
  for (let s of sides) {
    tube(
      head,
      '#663821',
      [
        [1, 0, 12 * s],
        [12, -0.94, 14.43 * s],
        [23, -0.49, 11.55 * s],
        [30.94, -1.03, 7.71 * s],
        [33.86, -0.88, 0.01],
      ],
      0.29,
    )
    ball(head, tan, [15.4, 7.16, 12.194 * s], [5.372, 5.181, 4.29])
    lensEye(head, F, s, [16.1, 7.21, s * 14.77], [4.267, 4.43, 2.627], 0xd0a557, [0.121, 0.741], 0.37)
    tube(
      head,
      '#683617',
      [
        [11.68, 7.12, s * 15.42],
        [13.7, 3.92, s * 15.31],
        [17.71, 3.27, s * 15.49],
        [20.29, 6.17, s * 13.9],
      ],
      0.381,
    )
    for (let j = 0; j < 7; j++) {
      const x = 6.9 + j * 3.911
      const z = 14.861 - Math.max(0, x - 14.2) ** 1.11 * 0.354
      ball(head, j === 1 || j === 4 ? '#5c3223' : cream, [x, -2.261, s * z], [1.623, 0.631, 0.472], [], 10)
    }
    tube(
      head,
      cream,
      [
        [11.26, 7.57, s * 15.98],
        [13.4, 10.95, s * 15.45],
        [17.7, 11.7, s * 15.4],
        [21, 7.27, s * 13.22],
      ],
      0.89,
    )
    ball(head, '#513225', [30.67, 3.74, s * 5.16], [0.89, 0.46, 0.81])
    ball(head, '#704535', [4.35, 3.32, s * 14.65], [1.62, 2.15, 1.05])
  }
  combine(head)
  combine(root, (o) => o === head || o === tail)
  root.position.y = -0.46
  const pose = bindParts(root, tail, (j) => {
    const base = j([-39, 14, -2], (x) => ramp(-29, -61, x))
    const tip = j([-88, 11, 2], (x) => ramp(-69, -107, x), base)
    return (t) => {
      const u = timing(t, 14.22)
      const fix = event(u, 0.39, 0.61, 1.57, 0.96)
      const see = event(u, 6.37, 0.78, 1.82, 1.18)
      head.rotation.y = -0.121 - 0.208 * fix + 0.165 * see
      head.rotation.z = 0.116 * fix - 0.068 * see
      head.rotation.x = -0.078 * fix + 0.039 * see
      const flex = (v) => event(v, 1.58, 1.72, 0.38, 1.82) - 0.64 * event(v, 7.53, 1.06, 1.1, 1.41)
      base(0, 0.097 * flex(u))
      tip(0, 0.223 * flex(u - 0.51), -0.064 * event(u, 7.73, 0.63, 0.39, 0.84))
    }
  })
  return {
    root,
    angle: 0.629,
    pitch: 0.281,
    center: [-17, 14, 6],
    span: 255,
    move(t) {
      pose(t)
    },
  }
}

function scaleSkin(F, face = false) {
  const W = face ? 1024 : 3072,
    H = face ? 896 : 384
  const scales = F.texture(W, H, (ctx, w, h) => {
    let g = ctx.createLinearGradient(0, 0, 0, h)
    for (let [k, color] of [
      [0, '#97b72e'],
      [0.27, '#2a7630'],
      [0.445, '#c4db56'],
      [0.51, '#fff39c'],
      [0.7, '#51ae2d'],
      [1, '#83b71d'],
    ])
      g.addColorStop(k, color)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    const step = face ? 36 : 8
    for (let y = 0; y < h; y += step * 0.76) {
      for (let x = 0; x < w + step; x += step) {
        const xx = x + step * 0.5 * (Math.round(y / (step * 0.76)) % 2)
        F.oval(ctx, xx, y, step * 0.54, step * 0.64, '#133b1c64', 0.5)
        F.oval(
          ctx,
          xx,
          y - 0.7,
          step * 0.49,
          step * 0.53,
          F.pick(['#a0db269c', '#85cd4675', '#23a536a1', '#93de4d66']),
          0.47,
        )
        F.oval(ctx, xx - 1, y - step * 0.26, step * 0.21, step * 0.11, '#ecffb787', 0.45)
      }
    }
    if (!face)
      for (let i = 0; i < 125; i++) {
        let x = F.r(1, w),
          y = F.r(1, h),
          d = F.r(1.4, 5.35)
        if (y > 138 && y < 241) continue
        F.oval(ctx, x, y, d, d * 1.15, F.pick(['#f4f3c7', '#ffdd7a', '#f7fff8']))
        if (i % 2 === 1) F.oval(ctx, x + 2, y + 3, d * 1.3, d * 1.09, '#ffffd8')
      }
    F.grain(ctx, w, h, 18)
  })
  return mmRelief(
    new T.MeshStandardMaterial({ map: scales, bumpMap: scales, bumpScale: 0.42 }),
    [face ? 1.86 : 2.361, 0.479, 0.432, 0.183],
    `
    pigment*=vec3(1.,.823,.827);
    pigment*=1.+fleck*.316;
    raised+=pore*.234;
  `,
    'tree-python',
  )
}

function drape(depth) {
  const samples = [
    [-117, 13, -29],
    [-114, -17, -39],
    [-109, -3, -46],
  ]
  for (let i = 0; i <= 180; i++) {
    const t = i / 180,
      u = t * TAU * 2.917 - 0.875
    const radius = 45.75 + 5.73 * Math.sin(PI * t) + 1.2 * Math.sin(15 * t)
    const drop = depth * (0.314 * Math.sin(PI * t) ** 2 + 0.81 + 0.27 * Math.sin(11 * t)) + 0.86
    const x = -91 + 167 * t + 3.03 * Math.sin(10.3 * t) + 3.6 * Math.cos(u + 0.54)
    const y =
      radius * Math.cos(u) -
      (radius - 42.76 - 3.176 * Math.sin(PI * t)) * Math.max(0, Math.cos(u)) ** 3 -
      drop * (1 - Math.cos(u)) ** 1.25
    const z = radius * Math.sin(u) + 0.024 * drop * Math.sin(2 * u)
    samples.push([x, y, z])
  }
  samples.push(
    [79, 16, -42],
    [78, 42, -19],
    [79, 45, 14],
    [76, 30, 51],
    [58, 8, 74],
    [37, -3, 89],
    [17, -7, 93],
  )
  return samples
}
export function python(parent, F) {
  const { ball, group, loft, tube, taper, skin, combine } = F
  let root = group(parent)
  const body = scaleSkin(F),
    lime = mmRelief(skin('#779e2b'), [1.13, 0.527, 0.432, 0.143]),
    light = skin('#dbdf6a')
  // Three uneven suspended loops with a fourth turn over the branch
  // leading onto a free neck. Normalize by arc length, including the 52 mm head.
  let samples = drape(20)
  const path = new T.CatmullRomCurve3(samples.map((p) => new V(...p)))
  path.arcLengthDivisions = 1024
  const factor = 1448 / path.getLength()
  samples = samples.map((row) => row.map((q) => q * factor))
  const axis = new T.CatmullRomCurve3(samples.map((p) => new V(...p)))
  axis.arcLengthDivisions = 1024
  // Align the ventral stripe toward the inside of each loop.
  let centre, tangent, side, up, radius
  const skinGeo = F.surface(
    464,
    44,
    (u, w) => {
      if (w === 0) {
        centre = axis.getPointAt(u)
        tangent = axis.getTangentAt(u)
        const outward = new V(0, centre.y, centre.z).normalize()
        outward.lerp(new V(0, 1, 0), ramp(0.911, 0.986, u))
        side = new V().crossVectors(tangent, outward).normalize()
        up = new V().crossVectors(side, tangent).normalize()
        radius =
          Math.min(1, u * 10.61 + 0.022) *
          (17.78 + 4.373 * Math.sin(PI * u)) *
          (1 - 0.249 * ramp(0.923, 1, u))
      }
      const a = TAU * w
      return centre
        .clone()
        .addScaledVector(up, radius * Math.cos(a))
        .addScaledVector(side, radius * Math.sin(a) * 1.028)
    },
    true,
  )
  const spine = F.mesh(root, skinGeo, body)
  const head = group(root, samples.at(-1), [0, -2.274, -0.045])
  loft(head, scaleSkin(F, true), [
    [-8, 0, 0, 5, 9],
    [0, 0, 0, 14, 14],
    [12, 1, 0, 15, 19],
    [21, 0.6, 0, 14.56, 21],
    [35, -0.4, 0, 11.55, 14.63],
    [47, -2.3, 0, 8.4, 8.6],
    [52, -3.57, 0, 1.85, 0.13],
  ])
  ball(head, light, [24, -6.65, 0], [26.4, 7.81, 16.12])
  for (let s of sides) {
    ball(head, lime, [29.67, 5.32, 14.5 * s], [6.6, 6.7, 5.17])
    lensEye(head, F, s, [31, 5.1, s * 16.36], [5.49, 5.38, 3.816], 0xe9cc53, [0.142, 0.747], 0.43)
    tube(
      head,
      '#7fa12d',
      [
        [24, 5.873, 17.796 * s],
        [27, 10.369, 17.109 * s],
        [32.5, 10.891, 15.417 * s],
        [36.128, 6.591, 14.364 * s],
      ],
      1.246,
    )
    tube(
      head,
      '#24472c',
      [
        [5, -2.13, 17 * s],
        [20, -3.58, 20.3 * s],
        [35, -4.5, 15.53 * s],
        [47, -5.21, 9 * s],
        [51.65, -5.1, 0],
      ],
      0.58,
    )
    for (let j = 0; j < 6; j++) {
      const x = 32.71 + j * 2.83,
        y = -2.445 - j * 0.253,
        z = (16.6 - j * 1.58) * s
      ball(head, '#b4c85d', [x, y, z], [1.737, 1.357, 0.728], [0, 0.49 * s, 0], 14)
      ball(
        head,
        '#2e4311',
        [x + 0.142, y + 0.131, z + s * 0.569],
        [0.863, 0.622, 0.439],
        [0, 0.471 * s, 0],
        12,
      )
    }
    ball(head, '#293c14', [47.5, 2.57, s * 6.83], 1.41)
  }
  combine(head)
  const tongue = group(head, [51.83, -5.5, 0])
  taper(tongue, '#673348', [0, 0, 0], [12, -1, 0], 0.85, 0.57)
  for (let s of sides) taper(tongue, '#582f51', [12, -1, 0], [19, -1.1, s * 3.14], 0.57, 0.02)
  head.updateMatrix()
  head.matrixAutoUpdate = false
  const seated = head.matrix.clone(),
    turn = new T.Matrix4(),
    angles = new T.Euler()
  const pose = bindParts(root, spine, (j) => {
    // The turns of the coil overlap in space. Arc length selects just the
    // free last section and leaves the part wrapped around the bough fixed.
    const neck = j(samples.at(-3), (x, y, z, m, node, i) =>
      ramp(0.933, 0.994, spine.geometry.attributes.uv.getX(i)),
    )
    return (t) => {
      const u = timing(t, 21.64)
      const sniff = event(u, 0.84, 2.4, 2.74, 2.97)
      const look = event(u, 11.49, 2.15, 1.86, 3.55)
      neck(0, 0.149 * sniff - 0.126 * look, 0.117 * sniff - 0.053 * look)
      turn.makeRotationFromEuler(
        angles.set(0.051 * sniff, 0.107 * sniff - 0.161 * look, -0.109 * sniff + 0.071 * look),
      )
      head.matrix.copy(neck.matrix).multiply(seated).multiply(turn)
      head.matrixWorldNeedsUpdate = true
      const v = u - (u < 4.2 ? 3.07 : u < 9 ? 5.18 : 13.88)
      const length = event(v, 0, 0.156, 0.318, 0.179)
      tongue.visible = length > 0.053
      tongue.scale.x = length * (1.01 + 0.12 * Math.sin(32 * v))
      tongue.rotation.z = -0.106 + 0.178 * Math.sin(31 * v)
      tongue.rotation.y = 0.097 * Math.sin(21 * v)
    }
  })
  return {
    root,
    branch: true,
    angle: -0.215,
    pitch: 0.163,
    center: [-11, -22, 24],
    span: 311,
    move(t) {
      pose(t)
    },
  }
}
