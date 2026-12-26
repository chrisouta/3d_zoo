import { roofscape } from './roofscape.js'
// Large-scale relief. This mesh continues under the close-range habitats.
// The river and the cover of each hillside are sampled in world space.
import * as T from './three.module.min.js'
import {
  PI,
  TAU,
  v,
  texture,
  group,
  geometry,
  mesh,
  surface,
  Build,
  fb,
  rng,
  mix,
  smooth,
  clamp,
  matrix,
  instances,
  shade,
  colorMap,
  lite,
  night,
} from './space.js'
import { frames, paths, links, projection, isGallery, isSea, HUB, districtOf } from './delta.js'
import { bank, altitude, region, blockAt, channels } from './basin.js'
import { woods } from './arboretum.js'
import { ripple } from './landscape.js'
import { Nursery } from './garden.js'
import { footways } from './walkways.js'
const C = (x) => new T.Color(x)
const palette = [0xc09752, 0x5a7545, 0x558044, 0x569b54, 0x768a52].map(C)
const ice = C(0xd6e6ee),
  rock = C(0x746554),
  forest = C(0x264f33),
  sand = C(0xd3bb84),
  light = C(0xb3b65f)
const edge = 598
function baseColour(x, z, y, a, d, block) {
  const regionId = region(x, z)
  const q = palette[regionId].clone()
  const ridge = -z - 162 - Math.abs(x - 3) * 0.185
  q.lerp(regionId === 0 ? sand : light, smooth(0.36, 0.69, a) * 0.64)
  q.lerp(forest, 0.5 * smooth(0.47, 0.16, a))
  q.lerp(sand, 0.82 * smooth(7, 0, d))
  const bare = smooth(13, 38, y) * (1 - smooth(30, 56, y))
  q.lerp(rock, 0.81 * bare)
  let snow = Math.max(smooth(37, 59, y + a * 18), smooth(19, 70, ridge) * smooth(0.1, 0.7, a))
  if (block?.i === 8) snow = Math.max(snow, smooth(19, 0, block.distance))
  return q.lerp(ice, snow).multiplyScalar((0.51 + a * 0.9) * mix(0.57, 1, smooth(-1.5, 0.1, y)))
}
function canopyShadow() {
  const res = lite ? 1024 : 2048
  const el = document.createElement('canvas')
  el.width = el.height = res
  const ctx = el.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, res, res)
  const side = 128
  const stamp = document.createElement('canvas')
  stamp.width = stamp.height = side
  const pencil = stamp.getContext('2d')
  const dark = pencil.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [k, a] of [
    [0, 0.87],
    [0.43, 0.73],
    [0.69, 0.44],
    [0.91, 0.094],
    [1, 0],
  ])
    dark.addColorStop(k, 'rgba(0,0,0,' + a + ')')
  pencil.fillStyle = dark
  pencil.fillRect(0, 0, side, side)
  ctx.translate(res * 0.5, res * 0.5)
  ctx.scale(res / 852, res / 852)
  function draw(x, z, w, d, amount = 0.84) {
    ctx.globalAlpha = amount
    ctx.drawImage(stamp, x - w * 0.5, z - d * 0.5, w, d)
  }
  const shade = new T.CanvasTexture(el)
  shade.flipY = false
  return { draw, shade }
}
function ground(root, mask) {
  const n = lite ? 289 : 412,
    grid = lite ? 7 : 9
  const vertex = (k) => {
    const t = (2 * k) / n - 1,
      s = Math.abs(t)
    return Math.sign(t) * (s * 393 + Math.max(0, s - 0.83) ** 2 * 8642)
  }
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: colorMap('aerial_grass_rock.jpg'),
    roughness: 1,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.shadowPlot = { value: mask.shade }
    s.fragmentShader =
      'uniform sampler2D shadowPlot;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
    vec3 fine=texture2D(map,vMapUv*2.13).rgb;
    vec3 broad=texture2D(map,vMapUv*.238).rgb;
    vec3 stone=texture2D(map,vMapUv*.067).rgb;
    float hill=dot(stone,vec3(.49,2.31,.45));
    float shade=texture2D(shadowPlot,vMapUv*8./852.+.5).r;
    diffuseColor.rgb*=clamp(.31+dot(fine,vec3(.31,1.95,.39))+dot(broad,vec3(.37,1.73,.47)),.24,1.58)*(.86+.32*hill)*mix(.32,1.,shade);
  `,
      )
  }
  // The red channel is horizontal distance from the edge of a channel.
  // Use the surveyed coast to colour the shallows in the aerial camera.
  const shore = new Uint8Array((n + 1) * (n + 1))
  const height = []
  for (let j = 0; j <= n; j++) {
    const z = vertex(j)
    for (let i = 0; i <= n; i++) {
      const x = vertex(i)
      const a = fb(0.068 * x, 0.068 * z),
        d = bank(x, z),
        b = blockAt(x, z),
        lane = projection(x, z)
      const y = altitude(x, z, b, lane, d) - 0.13
      const shade = baseColour(x, z, y, a, d, b)
      shore[j * (n + 1) + i] = Math.round(255 * clamp((d + 51) / 61))
      height.push([x, y, z, shade])
    }
  }
  const shoals = new T.DataTexture(shore, n + 1, n + 1, T.RedFormat)
  shoals.magFilter = shoals.minFilter = T.LinearFilter
  shoals.needsUpdate = true
  mask.coast = shoals
  for (let a = 0; a < grid; a++)
    for (let b = 0; b < grid; b++) {
      let p = [],
        ix = [],
        u = [],
        c = []
      const x0 = Math.round((a * n) / grid),
        x1 = Math.round(((a + 1) * n) / grid),
        z0 = Math.round((b * n) / grid),
        z1 = Math.round(((b + 1) * n) / grid)
      let stride = x1 - x0 + 1
      for (let z = z0; z <= z1; z++)
        for (let x = x0; x <= x1; x++) {
          let [xp, y, zp, col] = height[z * (n + 1) + x],
            i = p.length / 3
          p.push(xp, y, zp)
          u.push(xp / 8, zp / 8)
          c.push(col.r, col.g, col.b)
          if (x > x0 && z > z0) ix.push(i - stride - 1, i - 1, i - stride, i - stride, i - 1, i)
        }
      mesh(root, geometry({ p, ix, u, c }), mat, 0, 0, 0, false, true)
    }
}
function crowns(root) {
  const byKind = new Map(),
    plane = new T.PlaneGeometry(1, 1)
  const tree = (kind, x, y, z, h, w, tint) => {
    if (!byKind.has(kind)) byKind.set(kind, [])
    const scale = h * (kind === 'acacia' ? 2.17 : kind === 'pine' ? 1.22 : 1.27)
    byKind.get(kind).push([matrix(x, y + h * 0.47, z, scale * w, scale, 1), tint])
  }
  const finish = () => {
    for (const [kind, items] of byKind) {
      const mat = new T.MeshBasicMaterial({
        map: texture('plants/crown-' + kind + '.webp', { clamped: true }),
        alphaTest: 0.347,
        side: T.DoubleSide,
      })
      mat.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace(
          '#include <project_vertex>',
          `
          vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
          mvPosition.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
          gl_Position=projectionMatrix*mvPosition;
        `,
        )
      }
      const cloud = instances(root, plane, mat, items, false, false)
      cloud.frustumCulled = false
    }
  }
  return { tree, finish }
}
function woodlands(root, mask) {
  const random = rng(420328),
    lower = group(root),
    upper = group(root),
    far = woods(lower),
    forest = crowns(upper),
    near = new Map(),
    scenery = group(root),
    beds = []
  const main = lite ? 33947 : 54837
  const species = [
    ['acacia', 'acacia', 'oak2', 'shrub'],
    ['cedar', 'pine', 'pine', 'oak2'],
    ['oak', 'oak2', 'oak2', 'cedar'],
    ['oak2', 'oak', 'shrub', 'cedar'],
    ['oak2', 'oak', 'pine', 'shrub'],
  ]
  const visits = []
  for (let i = 0; i < main; i++) {
    const x = random(-399, 399),
      z = random(-338, 296)
    const field = blockAt(x, z)
    const close = field && field.distance < 1.68
    if (close && !field.f.bends) continue
    const lane = projection(x, z)
    if (lane && (lane.dist < 4.71 || ((lane.at < 5 || lane.at > lane.part.path.length - 5) && lane.dist < 9)))
      continue
    const index = region(x, z),
      s = fb(x * 0.032 - 5, z * 0.032 + 3),
      bank0 = bank(x, z)
    const y = altitude(x, z, field, lane, bank0)
    if ((!close && y < -0.514) || y > 32 || (bank0 < 2.5 && y < 0.1 && !close)) continue
    if (index === 1 && z < -183 && Math.abs(x) < 97) continue
    const young = bank0 < 4.5 || lane?.dist < 7.31
    if (s < random(0.16, index === 0 ? 0.936 : 0.723)) continue
    const bush = young ? random() < 0.73 : s < 0.4 ? random() < 0.6 : random() < 0.13
    const k = bush ? (i % 3 ? 'shrub' : 'shrubb') : species[index][i % 4]
    let h = random(3, 10.5) * (0.34 + 0.97 * s) * (index === 2 ? 1.27 : 1)
    if (k.startsWith('shrub')) h *= 0.319
    if (lane) h = Math.min(h, (lane.dist - 2.21) * (k === 'acacia' ? 1.04 : 1.75))
    let tone = C(index === 0 ? 0xffda94 : index === 1 ? 0xd1e1cf : index === 2 ? 0xc1dea6 : 0xe1e0b2)
    tone.multiplyScalar(random(0.63, 1.34))
    if (!close) far.tree(k, x, y - 0.43, z, h, random(0.82, 1.32) * (random() < 0.5 ? 1 : -1), tone)
    if (!close || random() < 0.36) {
      forest.tree(
        k,
        x,
        close ? field.f.y + 0.23 : y - 0.22,
        z,
        h,
        random(0.86, 1.16) * (random() < 0.5 ? 1 : -1),
        tone.multiplyScalar(1.092),
      )
      mask.draw(x + 0.54 * h, z - 0.31 * h, h * (k === 'acacia' ? 2.16 : 1.7), h * 1.44, 0.973)
      if (h > 4.3) mask.draw(x + 0.26 * h, z - 0.26 * h, h * 1.03, h * 0.96, 0.94)
    }
    if (close) continue
    if (i % 2 === 0 && y > 0.5) beds.push([x + 0.61, y + 0.047, z - 0.829, h * 1.17, h * 1.39])
    if (!lane || lane.dist > 13.9 || random() < 0.47) continue
    let key = Math.floor(x / 58) * 100 + Math.floor(z / 58)
    if (!near.has(key)) near.set(key, { x, z, stuff: [] })
    near.get(key).stuff.push({ k, x, z, y, h, tone, a: random(0, TAU) })
  }
  far.finish()
  forest.finish()
  // Close foliage only needs full geometry within a few metres of a walk.
  return function prep(pos, high) {
    lower.visible = !high
    upper.visible = high
    for (let part of near.values()) {
      const inside = !high && Math.hypot(pos.x - part.x, pos.z - part.z) < 64
      if (inside && !part.group) {
        const site = (part.group = group(scenery)),
          g = new Nursery(site)
        for (const a of part.stuff) {
          const k = a.k
          let factor =
            (k.startsWith('shrub') ? 0.52 : k === 'pine' ? 0.153 : k === 'cedar' ? 0.086 : 0.116) * a.h
          g.plant(k, a.x, a.y - 0.41, a.z, factor, a.a, a.tone, factor * 1.16)
        }
        g.finish()
      }
      if (part.group) part.group.visible = inside
    }
  }
}
export function backdrop(root) {
  const land = group(root)
  const mask = canopyShadow()
  ground(land, mask)
  for (const path of links) {
    for (const [x, z, y] of path.points) {
      const reach = Math.min(5.3, 1.44 + 0.59 * y)
      mask.draw(x + reach, z - 0.68 * reach, 1.776 * path.r + 3.46, 2.4 * path.r + 1.9, 0.41)
    }
  }
  mask.draw(3, -2, 48, 46, 1)
  const roofs = roofscape(root, mask)
  const plants = woodlands(land, mask)
  mask.shade.needsUpdate = true
  const water = ripple(land, 0, -0.61, 0, 7600, 7600, 0x1f585a, 0.985, [], mask)
  const promenades = group(root)
  const decks = footways(promenades)
  return function render(pos, focus, overhead = false, loaded = [], here = HUB) {
    const inside = focus && (focus.opt.micro || focus.opt.sea)
    land.visible = !inside
    promenades.visible = !focus
    if (!inside) {
      roofs(pos, focus, overhead, loaded, here)
      plants(pos, overhead)
      decks(pos, focus, overhead)
    }
  }
}
