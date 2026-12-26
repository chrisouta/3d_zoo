import { mmRelief, cornea } from './mini-surface.js'
import { bindParts, event, ramp, timing } from './mini-joints.js'
import { eyelids } from './mini-frogs.js'
// A raised resting pose shows the folded hind limbs and the line of scalloped folds.
// Units in this rig are mm. The vent is at -37 and the snout at +38.
import * as T from './three.module.min.js'
import { tools, PI, TAU, sides } from './form.js'
import { v, group } from './space.js'
function markings(F) {
  const map = F.texture(1536, 1024, (c, w, h) => {
    const r = F.r
    const grad = c.createLinearGradient(0, 0, w, 0)
    grad.addColorStop(0, '#083e42')
    grad.addColorStop(0.4, '#084949')
    grad.addColorStop(0.7, '#115d4c')
    grad.addColorStop(1, '#42875d')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 11300; i++) {
      let x = r(0, w),
        y = r(0, h),
        a = r(0.86, 25)
      F.oval(c, x, y, a, a * 0.81, F.pick(['#9cd88514', '#a3c77e15', '#161a1714', '#4a9c7318']), r(0, 3))
    }
    for (let i = 0; i < 1637; i++) {
      let x = r(0, w),
        y = r(0, h)
      let a = r(1.46, 8.65)
      c.strokeStyle = F.pick(['#f8f5cd', '#b3ccba', '#d5d5ad', '#d6ecc9'])
      c.lineWidth = r(1.42, 3.72)
      c.beginPath()
      c.moveTo(x, y)
      for (let j = 0; j < 6; j++) {
        x += r(-a * 0.61, a * 0.89)
        y += r(-a * 0.71, a * 0.77)
        c.lineTo(x, y)
      }
      c.stroke()
    }
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 11; i++) {
        let x = r(85, 859),
          y = (j ? 0.749 : 0.251) * h + r(-24, 22)
        let a = r(5, 19)
        F.oval(c, x, y, a * 1.42, a * 1.28, '#102324')
        F.oval(c, x, y, a * 1.32, a * 1.12, '#f4d684')
      }
    }
    F.grain(c, w, h, 23)
  })
  return F.mat(0xfafafa, { map, roughness: 0.37, bumpMap: F.noise, bumpScale: 0.00033 })
}
function irisTexture(F) {
  const map = F.texture(384, 384, (c, w, h) => {
    const r = F.r
    c.fillStyle = '#e4cf82'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1100; i++) {
      const a = r(0, TAU),
        rad = r(21, 188)
      const x = 192 + Math.sin(a) * rad,
        y = 192 + Math.cos(a) * rad
      c.strokeStyle = F.pick(['#fff8dc', '#e2ba55', '#cadacc', '#83663f', '#a7a494', '#fff1be'])
      c.lineWidth = r(0.7, 4)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + Math.sin(a) * r(6, 51), y + Math.cos(a) * r(6, 51))
      c.stroke()
    }
    const shade = c.createRadialGradient(192, 192, 93, 192, 192, 191)
    shade.addColorStop(0, '#f5f4d677')
    shade.addColorStop(0.82, '#b7762726')
    shade.addColorStop(0.96, '#6f4921')
    shade.addColorStop(1, '#101419')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    F.grain(c, w, h, 33)
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.282 })
}
export function fringedLeafFrog(pivot, size) {
  const F = tools(915),
    { ball, loft, tube, mat, mesh, surface, combine } = F
  const home = group(pivot),
    base = group(home),
    body = group(base)
  home.scale.setScalar(size / 75)
  const wet = markings(F),
    gold = mat(0xee9e15, { roughness: 0.412, bumpMap: F.noise, bumpScale: 0.000383 }),
    pale = mat(0xf2c350, { roughness: 0.528, bumpMap: F.noise, bumpScale: 0.000151 }),
    ochre = mat(0xe38d23, { roughness: 0.47 })
  gold.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `
    #include <normal_fragment_maps>
    vec2 st=vBumpMapUv;
    float dew=texture2D(bumpMap,st*.065).x;
    float throatPore=texture2D(bumpMap,st).x;
    diffuseColor.rgb*=vec3(.71,.557,.41)+dew*.34+throatPore*.265;
   `,
    )
  }
  const ring = mat(0x245745, { roughness: 0.38 }),
    black = mat(0x10130f, { roughness: 0.32 }),
    moss = mat(0x165852, { roughness: 0.47 })
  // Pale ventral border breaks into dark-edged spots at the hind folds.
  function freckle(material) {
    mmRelief(
      material,
      [0.519, 0.391, 0.345, 0.276],
      `
      float fold=smoothstep(3.,7.,place.y)*(1.-smoothstep(8.,13.,place.y))*
        (1.-smoothstep(-9.,-5.,place.x))*smoothstep(18.,23.4,abs(place.z));
      float rib=sin(place.x*1.216+place.y*.379+sin(place.x*1.81)*.28);
      rib-=pow(abs((place.y-6.64-.114*(place.x+23.)-.516*sin(place.x*.48))*.414),2.);
      float freckle=fold*smoothstep(-.123,.133,rib);
      float top=smoothstep(.012,.085,pigment.g-pigment.r);
      pigment=mix(pigment,pigment*vec3(.681,.793,.672),top);
      pigment=mix(pigment,vec3(.012,.021,.014),freckle);
      pigment=mix(pigment,vec3(.964,.721,.123),freckle*smoothstep(.137,.25,rib));
      raised+=.238*cell.r*cell.b;
    `,
      'fringed',
    )
  }
  freckle(wet)
  for (const mat of [gold, ochre, pale]) mmRelief(mat, [0.478, 0.446, 0.411, 0.218])
  mmRelief(moss, [0.433, 0.448, 0.376, 0.171])
  // Profile sections are [x, vertical centre, depth offset, vertical radius, lateral radius].
  const rows = [
    [-37, 9, 0, 0.37, 0.23],
    [-33, 10, 0, 6.1, 8.83],
    [-26, 13, 0, 8.85, 13.27],
    [-15, 15.6, 0, 11.25, 14.75],
    [-6, 18.45, 0, 12.9, 15.31],
    [5, 21.92, 0, 12.41, 15.14],
    [12, 24.7, 0, 11.7, 16.93],
    [17.5, 26.45, 0, 11.03, 17.17],
    [23, 27.4, 0, 10.65, 16],
    [28, 28.2, 0, 9.16, 14.51],
    [33.5, 28.47, 0, 6.7, 11.34],
    [36.18, 28.51, 0, 4.33, 7.67],
    [38, 28.5, 0, 0.27, 0.3],
  ]
  const axis = new T.CatmullRomCurve3(rows.map((q) => v(q[0], q[1], q[2])))
  const radius = new T.CatmullRomCurve3(rows.map((q, j) => v(q[3], q[4], j * 4)))
  function profile(t, a) {
    const p = axis.getPoint(t),
      s = radius.getPoint(t)
    return [p.x, p.y + Math.cos(a) * s.x, p.z + Math.sin(a) * s.y]
  }
  function lip(t) {
    return 1.865 + 0.057 * Math.sin(t * 11.2) + 0.086 * Math.cos(t * 8.92)
  }
  function belly(t, u) {
    let a = lip(t)
    return profile(t, a + u * (TAU - 2 * a))
  }
  function dorsal(t, u) {
    return profile(t, lip(t) * (2 * u - 1))
  }
  const g = surface(114, 72, dorsal, true)
  // Remap the two edges of the dorsal texture onto the spine.
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.54 * (uv.getY(i) - 0.5))
  mesh(body, g, wet)
  mesh(body, surface(94, 44, belly, true), gold)
  const iris = cornea(irisTexture(F))
  cornea(black)
  let eyeGroups = []
  for (let s of sides) {
    let seam = Array.from({ length: 45 }, (_, j) => dorsal(j / 44, s === 1 ? 1 : 0))
    tube(body, pale, seam, (u) => 0.206 + 0.418 * (1 - u), 60, 9)
    const mouth = Array.from({ length: 23 }, (_, k) => {
      let t = 0.525 + (0.475 * k) / 22,
        q = profile(t, s * (lip(t) - 0.157 * (1 - t) - 0.015))
      q[1] -= 0.16
      q[2] += s * 0.063
      return q
    })
    tube(body, black, mouth, 0.127, 45, 8)
    for (let i = 0; i < 6; i++) {
      const t = 0.135 + i * 0.051,
        p = profile(t, s * (lip(t) - 0.143 + 0.044 * Math.sin(i * 1.62)))
      const r = 1.094 + 0.268 * Math.sin(i * 2.7 + 0.3)
      ball(body, black, p, [1.447 * r, 1.166 * r, 0.513], [], 14)
      p[2] += s * 0.198
      ball(body, pale, p, [1.247 * r, 0.976 * r, 0.474], [], 14)
    }
    const outer = group(body, 23.15, 32.36, 13.96 * s)
    outer.scale.setScalar(0.826)
    outer.rotation.order = 'YXZ'
    outer.rotation.y = s === 1 ? 0.362 : PI - 0.362
    outer.rotation.x = -0.107
    ball(outer, wet, [0, 0, -1.32], [6.53, 6.88, 4.28])
    ball(outer, ring, [0, 0, 0.69], [5.63, 5.74, 3.91])
    const brow = [
      [-5.317, 0.467, 1.83],
      [-3.281, 4.613, 1.76],
      [0.24, 5.614, 1.817],
      [3.226, 4.427, 1.737],
      [5.45, 0.86, 1.69],
    ]
    tube(outer, ring, brow, 0.561)
    const globe = group(outer, 0, 0, 3.86)
    eyeGroups.push(globe)
    const irisCap = surface(25, 56, (u, t) => [
      4.55 * u * Math.cos(t * TAU),
      4.61 * u * Math.sin(t * TAU),
      1.54 * (1 - u * u) - 0.51,
    ])
    let tex = irisCap.attributes.uv
    for (let j = 0; j < tex.count; j++) {
      const u = tex.getX(j),
        theta = tex.getY(j) * TAU
      tex.setXY(j, 0.5 + 0.5 * u * Math.cos(theta), 0.5 + 0.5 * u * Math.sin(theta))
    }
    mesh(globe, irisCap, iris)
    ball(globe, black, [0.04, 0.06, 0.43], [0.59, 3.12, 0.671], [-0.01, 0.002, -s * 0.061])
    ball(body, ring, [33.8, 32.706, 8.389 * s], [1.376, 0.93, 1.42])
    ball(body, black, [34.28, 33.195, 8.843 * s], [0.64, 0.53, 0.788])
    // Flexed hind limb. The scalloped fringe is a thin double-sided skin fold.
    const hip = [-27, 13.34, 9 * s],
      knee = [-7, 12, 17.21 * s],
      ankle = [-35.52, 6.66, 19.08 * s]
    tube(base, gold, [hip, [-17.92, 13, 15 * s], knee], (u) => 6.01 + 0.98 * Math.sin(u * PI), 30, 23)
    tube(base, wet, [hip, [-18.87, 16.02, 14 * s], knee], (u) => 5.84 + 2.16 * Math.sin(u * PI), 44, 26)
    ball(base, wet, knee, [6.26, 6.52, 6.18])
    tube(
      base,
      wet,
      [knee, [-17.75, 8.23, 20.04 * s], [-29.86, 6.43, 21.26 * s], ankle],
      (u) => 5.16 - 1.38 * u + 1.65 * Math.sin(u * PI),
      44,
      26,
    )
    const drape = wet.clone()
    drape.side = T.DoubleSide
    freckle(drape)
    const fold = (u, t) => {
      const w = Math.sin(u * PI),
        scallop =
          0.34 + 0.4 * Math.abs(Math.sin(18 * u)) + 1.73 * Math.pow(Math.abs(Math.sin(22 * u + 0.8)), 6)
      return [
        -36.08 + 29.15 * u - 2.25 * t,
        6.14 + u * 5.34 - w * 1.11 - t * (4.23 + scallop * 0.44),
        s * (20.37 + 3.83 * w + t * (1.92 + scallop * w)),
      ]
    }
    mesh(base, surface(115, 9, fold), drape)
    tube(
      base,
      pale,
      Array.from({ length: 80 }, (_, j) => fold(j / 79, 1)),
      0.201,
      108,
      6,
    )
    tube(base, ochre, [ankle, [-26, 3.38, 19 * s], [-14, 2.12, 16 * s]], (u) => 3.72 - 1.93 * u)
    ball(base, moss, ankle, [3.85, 4.11, 3.78])
    for (let j = 0; j < 5; j++) {
      let x = -7.2 - 2.94 * Math.abs(j - 2),
        z = s * (12.6 + j * 3.61)
      tube(
        base,
        gold,
        [
          [-15, 2.58, 16 * s],
          [-11.46, 1.24, 15.5 * s],
          [x, 1.08, z],
        ],
        0.914,
        14,
        8,
      )
      ball(base, pale, [x, 1.18, z], [1.773, 1.023, 1.336], [], 13)
    }
    // Forelimbs and four splayed fingers with enlarged terminal pads.
    const elbow = [5.14, 12.31, 21.64 * s],
      wrist = [16.73, 3.29, 21.11 * s]
    tube(
      base,
      gold,
      [[10.74, 18.73, 11.25 * s], [8.12, 15.4, 18 * s], elbow],
      (u) => 3.98 + 0.53 * Math.sin(PI * u),
      24,
      18,
    )
    const front = [elbow, [7.11, 9.43, 23.96 * s], [12.68, 5.44, 23.6 * s], wrist]
    const frontCurve = new T.CatmullRomCurve3(front.map((p) => v(...p)))
    const crease = surface(50, 5, (u, f) => {
      const p = frontCurve.getPointAt(u),
        w = Math.sin(PI * u)
      return [
        p.x - w * f * 1.34,
        p.y - 2.27 + w * f * 1.04,
        p.z + s * (1.797 + w * (1.376 + f * (1.754 + 0.377 * Math.cos(u * 29.31)))),
      ]
    })
    mesh(base, crease, drape)
    ball(base, wet, elbow, [4.97, 4.16, 4.41])
    tube(
      base,
      wet,
      [elbow, [7.33, 9.19, 23.76 * s], [12.62, 5.67, 23.58 * s], wrist],
      (u) => 4.06 - 1.82 * u + 0.327 * Math.sin(PI * u),
      32,
      19,
    )
    ball(base, gold, wrist, [3.73, 2.543, 3.48])
    for (let [j, [x, z]] of [
      [23.17, 13.8],
      [28.75, 19.54],
      [25.55, 25.67],
      [20.61, 29.16],
    ].entries()) {
      let end = [x, 1.321, s * z]
      tube(
        base,
        gold,
        [wrist, [18.82, 2.07, s * (20.665 + j * 1.84)], [(x + 17) * 0.51, 1.2, s * (z + 22) * 0.5], end],
        (u) => 1.196 - 0.361 * u + 0.13 * Math.sin(u * 11),
        23,
        12,
      )
      ball(base, ochre, [x, 0.61, end[2]], [2.148, 0.583, 1.773], [], 16)
      ball(base, gold, end, [2.082, 1.147, 1.846], [], 21)
    }
  }
  const close = eyelids(F, eyeGroups, 4.78, 1.52, 0.083, 0x195d51)
  combine(body, (o) => eyeGroups.includes(o))
  combine(base, (o) => o === body)
  const pose = bindParts(base, body, (j) => {
    const upper = j([1, 20, 0], (x) => ramp(-13, 15, x))
    const jaw = j(
      [18, 21, 0],
      (x, y, z) => ramp(3, 19, x) * ramp(37, 25, x) * ramp(27, 20, y) * ramp(14, 7, Math.abs(z)),
      upper,
    )
    return (t) => {
      const u = timing(t, 16.62)
      const rise = event(u, 0.83, 1.33, 1.88, 1.89)
      const lean = event(u, 8.43, 1.31, 2.13, 1.67)
      upper(0.031 * rise, 0.083 * rise - 0.119 * lean, 0.072 * rise - 0.046 * lean)
      jaw(
        0,
        0,
        0,
        0.26 * rise,
        -0.67 * (0.5 + 0.5 * Math.sin(4.12 * t)) ** 2 - 1.11 * event(u, 3.46, 0.17, 0.19, 0.41),
      )
      close(event(u, 3.32, 0.16, 0.091, 0.225) + event(u, 12.79, 0.139, 0.11, 0.203))
    }
  })
  return {
    body: home,
    w: size,
    d: size * 0.872,
    h: size * 0.522,
    play(dt, t) {
      pose(t)
    },
  }
}
