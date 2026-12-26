import { mmRelief, cornea, amend, bisect } from './mini-surface.js'
import { setae } from './mini-setae.js'
import { event, timing } from './mini-joints.js'
import * as T from './three.module.min.js'
import { sides, PI, TAU } from './form.js'

function wingMap(F, underside) {
  const { texture, grain, oval, r } = F
  return texture(
    1024,
    1024,
    (c, w, h) => {
      let g = c.createRadialGradient(70, 491, 8, 315, 460, 720)
      for (let [k, col] of underside
        ? [
            [0, '#5d412e'],
            [0.45, '#ad8153'],
            [0.78, '#634c34'],
            [1, '#c19767'],
          ]
        : [
            [0, '#131830'],
            [0.18, '#1059bf'],
            [0.53, '#0e9bff'],
            [0.74, '#0586fc'],
            [0.92, '#163c8b'],
            [1, '#080e21'],
          ])
        g.addColorStop(k, col)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      const stroke = (x, y, x1, y1, x2, y2, color, width) => {
        c.strokeStyle = color
        c.lineWidth = width
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x1, y1, x2, y2)
        c.stroke()
      }
      for (let j = 0; j < 460; j++) {
        let x = r(103, 946),
          y = r(20, 1010)
        stroke(60, 503, x * 0.73, y * 0.93, x, y, underside ? '#51361d17' : '#75ffff14', r(0.8, 3.4))
      }
      const outer = [
        [103, 40],
        [298, 2],
        [500, -45],
        [786, 10],
        [934, 41],
        [1072, 132],
        [1090, 330],
        [1070, 479],
        [922, 636],
        [879, 740],
        [719, 913],
        [608, 1058],
        [392, 1127],
        [121, 1102],
      ]
      for (let [j, [x, y]] of outer.entries()) {
        const x1 = x * 0.335 + 40,
          y1 = mixValue(462, y, 0.15)
        stroke(64, 516, x1, y1, x, y, underside ? '#2c171885' : '#00102c89', j % 3 ? 4 : 6)
        stroke(
          x1 + 1,
          y1 + 2,
          x * 0.67,
          y * 0.73 + 140,
          x - 6,
          y - 2,
          underside ? '#ddc2886b' : '#0abbff71',
          2.7,
        )
      }
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(1024, 0)
      c.lineTo(1024, 1024)
      c.lineTo(0, 1024)
      c.lineTo(13, 785)
      c.bezierCurveTo(185, 979, 496, 947, 636, 737)
      c.lineTo(684, 634)
      c.bezierCurveTo(781, 612, 893, 438, 837, 141)
      c.bezierCurveTo(666, 104, 399, 155, 0, 420)
      c.closePath()
      c.fillStyle = underside ? '#4127158f' : '#100e1c'
      c.fill()
      const row = [
        [304, 934],
        [466, 908],
        [577, 823],
        [664, 724],
        [773, 581],
        [872, 462],
        [889, 316],
        [904, 204],
      ]
      if (underside) {
        for (let j = 0; j < 3; j++) {
          stroke(
            81,
            928 - j * 46,
            713,
            831 - j * 43,
            771,
            93 - j * 18,
            ['#37261a', '#e4c382', '#765c41'][j],
            22,
          )
        }
        for (let [j, [x, y]] of row.entries()) {
          x *= 0.8
          y = 516 + (y - 516) * 0.74
          let rr = j === 5 ? 79 : j % 3 === 1 ? 59 : 43
          for (let [k, col] of [
            [1.2, '#3a1e16'],
            [1, '#ffe4a4'],
            [0.84, '#694225'],
            [0.74, '#111721'],
            [0.39, '#6d3716'],
          ])
            oval(c, x, y, rr * k, rr * k, col)
          oval(c, x - rr * 0.14, y - rr * 0.26, rr * 0.14, rr * 0.18, '#ffffe8')
        }
      } else
        for (let [j, [x, y]] of row.entries()) {
          oval(c, x, y, 12, 18, j > 4 ? '#fffada' : '#eaa264', j * 0.21)
          oval(c, x + 9, y + 29, 5, 6, '#fff6df')
        }

      if (!underside) {
        // A broken fringe of blue scales grades into the black wing margin.
        const edge = (x, y, j) => {
          oval(
            c,
            x + r(-21, 21),
            y + r(-24, 24),
            r(0.51, 3.2),
            r(1.2, 5.2),
            j % 3 === 0 ? '#200f1881' : '#1890de57',
            r(0.1, 2.4),
          )
        }
        for (let i = 0; i < 1489; i++) {
          const t = i / 1489,
            u = 1 - t
          edge(
            13 * u ** 3 + 555 * t * u * u + 1488 * u * t * t + 636 * t ** 3,
            785 * u ** 3 + 2937 * t * u * u + 2841 * u * t * t + 737 * t ** 3,
            i,
          )
          edge(
            684 * u ** 3 + 2343 * t * u * u + 2679 * u * t * t + 837 * t ** 3,
            634 * u ** 3 + 1836 * t * u * u + 1314 * u * t * t + 141 * t ** 3,
            i,
          )
        }
      }
      grain(c, w, h, 34)
    },
    false,
  )
}
const mixValue = (a, b, v) => a + (b - a) * v
export function morpho(parent, F) {
  const { group, ball, tube, skin, mesh } = F
  const body = group(parent),
    black = skin('#171820', 0.55),
    velvet = skin('#262632')
  const base = ball(body, velvet, [0, 11, -14], [3.17, 3.85, 16.52])
  const throat = ball(body, black, [0, 11, 3], [4.78, 5.11, 15.78])
  for (const [part, n, len] of [
    [base, 1026, 0.761],
    [throat, 2985, 0.911],
  ]) {
    part.updateMatrix()
    const bind = new T.Matrix4().makeScale(0.001, 0.001, 0.001).multiply(part.matrix)
    setae(
      { body },
      part,
      { bind, span: new T.Vector3(0.001, 0.001, 0.001) },
      n,
      len,
      0.063,
      (x, y, z, r) => (y > 7.93 ? (r() < 0.743 ? 0x483728 : 0xaa8452) : 0),
      null,
      true,
    )
  }
  const lens = cornea(mmRelief(new T.MeshStandardMaterial({ color: 0x271c17 }), [0.146, 0.218, 0.314, 0.144]))
  ball(body, black, [0, 11.86, 18], [4.17, 4.56, 4.05])
  const top = new T.MeshPhysicalMaterial({
    color: 0xffffff,
    map: wingMap(F, false),
    roughness: 0.39,
    metalness: 0.18,
    iridescence: 0.39,
    iridescenceIOR: 1.44,
    side: T.DoubleSide,
  })
  amend(top, 'morpho', (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `
      #include <normal_fragment_maps>
      vec2 uv0=vMapUv-vec2(.036,.5);
      float blaze=smoothstep(.031,.436,diffuseColor.b-diffuseColor.r);
      float facing=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
      float fibre=sin(779.*uv0.y+11.7*sin(67.*uv0.x)+812.*uv0.x);
      float margin=pow(1.-facing,1.63);
      float flash=smoothstep(.216,.992,facing);
      vec3 oxide=mix(vec3(.041,.107,.316),vec3(.061,.661,.886),flash);
      vec3 natural=mix(diffuseColor.rgb,oxide*diffuseColor.b,.673);
      diffuseColor.rgb=mix(diffuseColor.rgb*vec3(2.773,2.137,1.196),
        natural*(1.+.129*fibre*(1.-smoothstep(.004,.012,length(fwidth(uv0))))),blaze);
      diffuseColor.rgb+=vec3(.069,.033,.122)*margin*blaze;
    `,
    )
  })
  const back = new T.MeshStandardMaterial({ map: wingMap(F, true), roughness: 0.63, side: T.DoubleSide })
  const wings = [],
    antennae = []
  for (let s of sides) {
    ball(body, lens, [s * 3.12, 13.05, 19.56], [2.219, 2.48, 2.308], [], 29)
    const a = [s * 2.1, 14.45, 20.45],
      b = [s * 10.75, 28.5, 37.23]
    const pivot = group(body, a),
      feel = group(
        pivot,
        a.map((x) => -x),
      )
    antennae.push(pivot)
    tube(feel, '#231615', [a, [s * 4.84, 21.75, 26.48], b], 0.205, 14, 7)
    ball(feel, black, b, [0.48, 0.86, 0.55])
    for (let k = 0; k < 3; k++) {
      tube(
        body,
        '#201411',
        [
          [s * 2, 9, 10 - k * 7],
          [s * (5 + k * 2), 7, 14 - k * 8],
          [s * 8, 0.64, 13 - k * 10],
          [s * 11, 0.41, 14 - k * 10],
        ],
        0.34,
        14,
        7,
      )
    }
    for (let part = 0; part < 2; part++) {
      const half = group(body, [s * 2.57, 13, 2])
      wings.push({ half, s, part })
      const shape = new T.Shape()
      if (part === 0) {
        shape.moveTo(0, 0)
        shape.bezierCurveTo(9, 31, 47, 55, 63, 52)
        shape.bezierCurveTo(70, 51, 66, 30, 65, 21)
        shape.bezierCurveTo(65, 1, 53, -10, 47, -9)
        shape.bezierCurveTo(28, -6, 16, -3, 0, 0)
      } else {
        shape.moveTo(0, 0)
        shape.bezierCurveTo(12, 6, 56, 4, 55, -14)
        shape.bezierCurveTo(51, -37, 28, -52, 10, -46)
        shape.bezierCurveTo(1, -44, 2, -16, 0, 0)
      }
      const geo = bisect(bisect(bisect(new T.ShapeGeometry(shape, 22)))),
        a = geo.attributes.position
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i),
          z = a.getY(i)
        geo.attributes.uv.setXY(i, x / 70, 0.5 + z / 110)
        const width = Math.hypot(x, z * 1.11)
        const scallop = 0.45 + 0.53 * Math.cos(z * 0.661 + x * 0.413)
        const edge = T.MathUtils.smoothstep(width, 42, 59)
        const bend = part ? 0.047 * x + 0.82 * Math.sin(z * 0.097) : 0.062 * x + 0.819 * Math.cos(z * 0.099)
        const vein = 0.147 * Math.cos(23.41 * Math.atan2(z, x))
        a.setXYZ(
          i,
          s * (x - edge * scallop),
          bend + vein + 0.257 * Math.sin(z * 0.46) + (part ? 0 : 1.393),
          z - Math.sign(z) * scallop * edge,
        )
      }
      geo.computeVertexNormals()
      mesh(half, geo, top)
      mesh(half, geo, back, [0, -0.26, 0])
    }
  }
  tube(
    body,
    black,
    [
      [0, 10, 21],
      [0, 4.2, 26],
      [0, -1.7, 24],
    ],
    0.23,
  )
  return {
    root: body,
    center: [0, 15, 6],
    angle: 0.295,
    pitch: 0.91,
    span: 186,
    move(t) {
      const u = timing(t, 15.77)
      const bask = event(u, 0.42, 1.76, 1.92, 1.47)
      const fold = event(u, 6.09, 1.07, 1.44, 1.96)
      const flutter = event(u, 11.26, 0.33, 0.06, 0.47) + 0.74 * event(u, 12.39, 0.38, 0.07, 0.63)
      for (const { half, s, part } of wings) {
        const lift = 0.283 - 0.239 * bask + 0.821 * fold + 0.447 * flutter
        // The leading wing overlaps the trailing one throughout each fan.
        half.rotation.z = s * (lift + (part ? 0 : 0.024 + 0.064 * flutter))
        half.rotation.y = s * (part ? 0.037 : -0.049) * fold
      }
      antennae[0].rotation.y = 0.129 * Math.sin(1.71 * t) + 0.128 * fold
      antennae[1].rotation.y = -0.117 * Math.sin(2.07 * t + 0.59) - 0.103 * bask
      antennae[0].rotation.x = 0.142 * bask
      antennae[1].rotation.x = 0.123 * bask
    },
  }
}
