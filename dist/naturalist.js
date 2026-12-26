import * as T from './three.module.min.js'
import { v, lite, smooth as s, clamp, noise } from './space.js'
import { finishSurface } from './landfinish.js'
import { refine } from './reefmesh.js'
import { portraits } from './portraits.js'
import { groom, furMaterial, hue } from './pelt.js'
import { ornaments } from './ornaments.js'
const { abs, sin, max, min } = Math

// Bending passes, guard-hair budget, maximum length as a fraction of
// height, grain spacing, surface character, roughness and shadow fill.
const coats = {
  lion: [1, 24800, 0.029, 1.8, 'short', 0.86, 0.007],
  lioness: [1, 20200, 0.018, 2.1, 'short', 0.82, 0.006],
  cub: [1, 23500, 0.028, 2.5, 'plush', 0.88, 0.006],
  tiger: [1, 24700, 0.031, 1.6, 'short', 0.89, 0.009],
  leopard: [1, 17200, 0.021, 1.85, 'short', 0.86, 0.008],
  leopardrest: [0, 19200, 0.036, 1.6, 'short', 0.84, 0.008],
  jaguar: [0, 23000, 0.024, 1.65, 'short', 0.79, 0.006],
  cheetah: [1, 18100, 0.019, 2.4, 'short', 0.85, 0.004],
  hyena: [1, 24100, 0.044, 1.79, 'plush', 0.89, 0.009],
  wolf: [0, 36000, 0.053, 1.59, 'plush', 0.91, 0.004],
  wolfrest: [0, 24700, 0.062, 1.43, 'plush', 0.9, 0.005],
  brown: [1, 39000, 0.054, 1.8, 'plush', 0.942, 0.011],
  polar: [0, 28900, 0.037, 2.4, 'plush', 0.902, 0.002],
  fox: [0, 31200, 0.102, 0.92, 'plush', 0.917, 0.006],
  otter: [0, 34900, 0.024, 2.72, 'short', 0.48, 0.006],
  seal: [0, 16500, 0.022, 2.3, 'short', 0.49, 0.005],
  capybara: [0, 10900, 0.035, 1.24, 'short', 0.91, 0.007],
  gorilla: [0, 34000, 0.046, 1.43, 'plush', 0.866, 0.012],
  ape: [0, 25200, 0.042, 1.64, 'short', 0.82, 0.008],
  lemur: [0, 24400, 0.026, 2.426, 'plush', 0.92, 0.005],
  macaque: [0, 25800, 0.038, 1.85, 'short', 0.88, 0.005],
  sloth: [0, 28100, 0.053, 1.4, 'plush', 0.917, 0.011],
  wildebeest: [1, 19700, 0.042, 1.763, 'short', 0.871, 0.015],
  buffalo: [1, 12700, 0.023, 2.5, 'short', 0.739, 0.012],
  bison: [2, 52300, 0.063, 1.7, 'curly', 0.923, 0.011],
  moose: [2, 33700, 0.036, 2.07, 'plush', 0.88, 0.011],
  gazelle: [1, 12100, 0.015, 2.94, 'short', 0.842, 0.006],
  giraffe: [0, 15200, 0.013, 3.8, 'short', 0.866, 0.005],
  giraffe2: [0, 13200, 0.013, 3.9, 'short', 0.86, 0.005],
  zebra: [1, 15400, 0.019, 2.73, 'short', 0.796, 0.005],
  hog: [1, 17400, 0.048, 1.55, 'bristle', 0.805, 0.009],
  dromedary: [1, 28300, 0.032, 2.32, 'curly', 0.93, 0.007],
  dc: [1, 18900, 0.039, 1.66, 'plush', 0.91, 0.01],
  eleaf: [0, 1200, 0.011, 2.858, 'hide', 0.762, 0.012],
  female: [1, 1300, 0.012, 3.12, 'hide', 0.789, 0.009],
  calf: [1, 3800, 0.017, 2.61, 'hide', 0.783, 0.011],
  rhino: [0, 0, 0, 2.37, 'hide', 0.792, 0.01],
  hippo: [1, 0, 0, 2.18, 'wet', 0.348, 0.008],
  hippo2: [0, 0, 0, 2.26, 'wet', 0.387, 0.009],
  croc: [0, 0, 0, 1.39, 'plates', 0.603, 0.006],
  macaw: [0, 10000, 0.014, 2.39, 'feather', 0.823, 0.003],
  flamingo: [0, 7450, 0.016, 2.56, 'feather', 0.832, 0.006],
  eagle: [1, 14800, 0.038, 1.41, 'feather', 0.849, 0.014],
  toucan: [0, 8100, 0.026, 2.37, 'feather', 0.832, 0.007],
}
const channels = {
  short: [0.855, 0.055, 0, 0.09],
  plush: [0.6, 0.262, 0, 0.138],
  curly: [0.274, 0.62, 0.034, 0.072],
  bristle: [0.917, 0, 0.048, 0.035],
  hide: [0.036, 0.133, 0.694, 0.137],
  wet: [0, 0.018, 0.52, 0.462],
  plates: [0, 0.258, 0.718, 0.024],
  feather: [0.631, 0.074, 0, 0.295],
}
const rendered = new WeakMap()
const darken = hue(0x64472c)
function tone(m, n) {
  const mat = m.material
  const code = {
    gorilla:
      'float lum=dot(t,vec3(.32,.54,.14)); t=mix(t,vec3(lum)*vec3(.96,.95,.98),.82); t*=1.-.78*smoothstep(.204,.46,lum);',
    bison:
      'float lum=dot(t,vec3(.3,.57,.13)); t=mix(t,lum*vec3(1.33,.917,.647),.48)+vec3(.024,.012,.005); t*=.75;',
    moose: 'float lum=dot(t,vec3(.28,.62,.1)); t=mix(t,lum*vec3(1.29,.94,.691),.48)+vec3(.021,.011,.006);',
    otter:
      'vec3 f=vec3(.087,.047,.028);float l=dot(t,vec3(.27,.58,.15)); t=mix(f*(.636+l*1.72),vec3(.461,.343,.237)*(.64+.46*l),smoothstep(.3,.52,l)*(1.-smoothstep(.805,.981,vCoat.y+.54*(vCoat.z+.647))))+.006;',
    croc: 'float lum=dot(t,vec3(.3,.55,.15));vec3 moss=vec3(.489,.615,.39);t=mix(t,t*moss*(.354+lum*.83),1.-smoothstep(.433,.82,lum));',
    flamingo:
      'float pinkness=smoothstep(.015,.26,t.r-t.b);t=mix(t,vec3(max(t.r,.52),t.g*.82+.145,t.b*.625+.087),pinkness*.69);',
    wildebeest:
      't*=1.35; t=mix(t,vec3(dot(t,vec3(.32,.5,.18)))*vec3(1.12,1.02,1.04),.493); t+=vec3(.014,.011,.007);',
    macaw: 't=mix(t,vec3(dot(t,vec3(.4,.42,.18))),.081);',
    polar: 't=mix(t,t*vec3(.92,.923,.944),smoothstep(.24,.74,t.g));',
    seal: 't=t*vec3(1.1,1.043,.97);',
    cheetah: 't*=vec3(1.052,1.014,.957);',
    capybara: 't=mix(t,vec3(.102,.054,.03),.109);',
    eagle: 't=mix(t,t*vec3(1.25,1.24,1.218)+.009,1.-smoothstep(.07,.6,t.r));',
    lemur: `
     t=mix(t,vec3(dot(t,vec3(.3,.59,.11))),.528);
     vec3 L=vec3(-.2037,.3206,.2162), R=vec3(-.1454,.3313,.1937);
     float eyePatch=min(distance(vCoat.xyz,L),distance(vCoat.xyz,R));
     float face=1.-smoothstep(.043,.081,distance(vCoat.xyz,(L+R)*.5));
     t=mix(t,mix(vec3(.006,.004,.006),vec3(.585,.558,.511),smoothstep(.016,.029,eyePatch)),.893*face);
     t=mix(t,vec3(.022,.016,.018),smoothstep(.215,.247,vCoat.z)*(1.-smoothstep(.015,.057,abs(vCoat.y-.291))));
   `,
    sloth: `
     vec3 eyeL=vec3(-.376,.508,.214),eyeR=vec3(-.267,.54,.217);
     float mask=min(distance(vCoat.xyz,eyeL),distance(vCoat.xyz,eyeR));
     float cheeks=1.-smoothstep(.036,.122,distance(vCoat.xyz,vec3(-.319,.514,.223)));
     t=mix(t,mix(vec3(.016,.011,.009),vec3(.478,.376,.247),smoothstep(.024,.043,mask)),.434*cheeks);
     t*=vec3(1.23,1.21,1.123);
   `,
    macaque:
      'float face=smoothstep(.741,.84,vCoat.y)*smoothstep(.219,.36,vCoat.z); t=mix(t,t*vec3(1.24,.586,.561)+vec3(.066,.003,.001),face*.773);',
    buffalo: 'float l=dot(t,vec3(.31,.59,.1)); t=mix(t,l*vec3(1.222,.965,.826),.41)+.003;',
    dc: 't=t*vec3(1.413,1.21,1.04)+vec3(.034,.012,.006);',
    brown: 't=t*vec3(1.123,1.033,.914);',
    tiger: 't=mix(t,t*vec3(1.1,1.05,1.),smoothstep(.049,.146,t.r));',
    fox: 't+=vec3(.014,.007,.002)*(1.-smoothstep(.1,.237,t.r));',
    gazelle: 't=mix(t,vec3(dot(t,vec3(.3,.6,.1))),.072);',
    hog: 't=mix(t,vec3(.04,.023,.014)+t*vec3(1.12,1.022,.88),.476);',
  }[n]
  if (!code) return
  const prev = mat.onBeforeCompile,
    key = mat.customProgramCacheKey()
  mat.customProgramCacheKey = () => key + '-pigment-' + n
  mat.onBeforeCompile = (shader, ...args) => {
    prev.call(mat, shader, ...args)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\n{vec3 t=diffuseColor.rgb;' + code + 'diffuseColor.rgb=t;}',
    )
  }
}
// A comb in the anatomical frame. Protect bill edges, exposed skin,
// antlers, the nose and feet. Long hair follows the shoulder and throat.
function guards(n, x, y, z, D, col, rand) {
  const a = abs(x)
  D.set(x * 0.71, -0.836, -0.91)
  switch (n) {
    case 'bison':
      D.z = 0.38
      if (z < -0.293 && y > 0.54 && a > 0.19) return 0
      if (z < -0.404 && y > 0.439 && y < 0.531) return 0.13
      if (y < 0.104) return 0
      if (z < -0.307 && y < 0.428) {
        col.multiply(darken)
        return s(-0.525, -0.394, z) * 1.46
      }
      return (0.27 + 0.97 * s(0.114, -0.216, z)) * s(0.066, 0.24, y)
    case 'moose':
      D.z = -0.42
      if (y < 0.17) return 0
      if (z > 0.35) return 0.18 + s(0.621, 0.595, y) * s(0.431, 0.334, z) * 1.3
      return 0.39 + 0.73 * s(0.634, 0.927, y)
    case 'wildebeest':
      if (y > 0.824 && z > 0.171) return 0
      if (z > 0.278 && y < 0.63) {
        D.z = 0.072
        return s(0.452, 0.329, z) * 1.85
      }
      if (z > 0.318) return 0.12
      if (z < -0.384) return 0.69
      return s(0.115, 0.433, y) * (0.37 + 0.62 * s(0.721, 0.885, y))
    case 'hog':
      if (z > 0.297 && y < 0.611) return 0
      D.y = y > 0.694 ? 0.33 : -0.874
      return s(0.126, 0.377, y) * (0.23 + 0.973 * s(0.694, 0.86, y))
    case 'dromedary':
    case 'dc':
      return s(0.104, 0.352, y) * (0.46 + 0.76 * s(0.666, 0.967, y)) * s(0.454, 0.361, z)
    case 'gazelle':
    case 'buffalo':
      if (n === 'gazelle' ? y > 0.732 : y > 0.388 && z > 0.226) return 0
      return s(0.146, 0.285, y)
    case 'giraffe':
    case 'giraffe2':
      D.set(0.016, -0.88, -1.34)
      return z < 0.29 ? 0.427 + 0.57 * s(0.437, 0.79, y) : 0.183
    case 'zebra':
      if (y > 0.824 && z < 0.327) D.set(0.025, 0.73, -1)
      return 0.4 + 0.83 * s(0.786, 0.88, y) * s(0.391, 0.292, z)
    case 'lion':
    case 'lioness':
    case 'cub':
      return s(0.48, 0.223, z) * (0.53 + 0.628 * s(0.371, 0.716, y))
    case 'cheetah':
    case 'leopard':
    case 'tiger':
      return s(0.45, 0.32, z) * (0.39 + 0.53 * s(0.566, 0.821, y))
    case 'leopardrest':
    case 'jaguar':
      return s(0.365, 0.148, z)
    case 'hyena':
      if (y > 0.831) D.set(0.04, 0.17, -1)
      return s(0.341, 0.23, z) * (0.48 + s(0.721, 0.958, y))
    case 'wolf':
    case 'wolfrest':
    case 'fox':
      return s(0.432, 0.324, z) * (0.4 + 0.56 * s(0.343, 0.69, y) + s(-0.251, -0.446, z))
    case 'brown':
      D.z = 0.42
      return 0.314 + 0.88 * s(-0.419, -0.263, z) * s(0.022, 0.49, y)
    case 'polar':
      D.z = -0.319
      return s(0.42, 0.296, z) * s(0.014, 0.31, y)
    case 'otter':
      D.z = 1.37
      D.y = -0.77
      return 0.285 + 0.787 * s(-0.451, -0.283, z)
    case 'seal':
      return 0.23 + 0.415 * s(0.448, 0.181, z)
    case 'capybara':
      return s(0.386, 0.288, z) * s(0.084, 0.282, y)
    case 'gorilla':
    case 'ape':
      D.set(x * 0.16, -1, -0.28)
      return s(0.09, 0.202, y) * (1 - s(0.14, 0.293, z) * s(0.615, 0.831, y))
    case 'sloth':
      D.y = -1.38
      return s(0.883, 0.813, y) * (1 - s(0.191, 0.34, z) * s(-0.154, -0.261, x))
    case 'macaque':
      return s(0.077, 0.285, y) * (1 - s(0.221, 0.365, z) * s(0.657, 0.822, y))
    case 'lemur':
      D.z = -0.422
      return s(0.416, 0.31, z) * s(0.028, 0.136, y)
    case 'eleaf':
    case 'female':
    case 'calf':
      D.y = 0.53
      return s(0.612, 0.912, y) * s(0.353, 0.258, z)
    case 'flamingo':
      return s(0.456, 0.566, y) * s(0.867, 0.691, y)
    case 'macaw':
      return s(0.38, 0.298, z) * s(0.164, 0.456, y)
    case 'eagle':
      D.set(x * 3.84, -0.13, -1.12)
      return s(0.44, 0.268, z) * s(0.31, 0.625, y)
    case 'toucan':
      return s(0.284, 0.201, z) * s(0.1, 0.219, y)
  }
  return 1
}
function shell(r, m, def, main) {
  const src = m.geometry,
    n = r.name,
    known = rendered.get(src)
  if (known) return known
  const [levels, count, length] = def
  let g = src.clone()
  if (n === 'moose') {
    // The original flat antlers are two detached UV islands.
    const old = g.index.array
    const discard = (i) => (i >= 538 && i <= 592) || (i >= 610 && i <= 674)
    const keep = []
    for (let j = 0; j < old.length; j += 3) if (!discard(old[j])) keep.push(old[j], old[j + 1], old[j + 2])
    g.setIndex(keep)
  }
  if (!g.attributes.normal) g.computeVertexNormals()
  if (!r.raw.parent && g.index && !Object.keys(g.morphAttributes).length && !g.groups.length) {
    const passes = lite && levels === 1 && g.index.count > 24000 ? 0 : levels
    for (let i = 0; i < passes; i++) g = refine(g)
  }
  const { w, h, d } = r
  const basis = r.body.matrixWorld.clone().invert().multiply(m.matrixWorld)
  const unit = new T.Matrix4().makeScale(1 / h, 1 / h, 1 / h).multiply(basis)
  // Native clips may also carry an import scale inside the bind pose.
  // Resolve it from three transformed unit vectors at the largest primitive.
  const basisInSkin = unit.clone()
  if (r.raw.parent && m.isSkinnedMesh) {
    const origin = m.applyBoneTransform(0, v())
    const axis = (d) => m.applyBoneTransform(0, d).sub(origin)
    basisInSkin.multiply(new T.Matrix4().makeBasis(axis(v(1, 0, 0)), axis(v(0, 1, 0)), axis(v(0, 0, 1))))
  }
  const inverse = basisInSkin.clone().invert()
  const scale = 1 / basisInSkin.getMaxScaleOnAxis()
  const p = v()
  const loc = new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)
  const prev = m.geometry
  m.geometry = g
  for (let i = 0; i < loc.count; i++) {
    m.getVertexPosition(i, p).applyMatrix4(unit)
    loc.setXYZW(i, p.x, p.y, p.z, 1)
  }
  m.geometry = prev
  g.setAttribute('coatLocal', loc)
  let tufts
  if (count && main && g.attributes.uv && g.attributes.normal && m.material.map) {
    tufts = groom(g, {
      count,
      length: length * scale,
      follow: true,
      seed: 9213 + count,
      variation: 0.437,
      halo: def[4] === 'curly' ? 0.733 : 0.573,
      width: length * scale * 0.043,
      comb(_, D, N, col, rand, j, pos) {
        const amount = guards(n, (pos.x * h) / w, pos.y, (pos.z * h) / d, D, col, rand)
        D.transformDirection(inverse)
        if (n === 'otter' && pos.y > 0.789) col.multiplyScalar(0.354)
        if (n === 'bison') {
          col.g *= 0.668
          col.b *= 0.411
        }
        if (n === 'gorilla') {
          const value = min(0.092, 0.32 * col.r + 0.56 * col.g + 0.12 * col.b)
          col.setRGB(value * 4.6, value * 4.3, value * 4.1)
        }
        if (n === 'lemur' && pos.y < 0.39 && pos.z > 0.142) return 0
        return amount * 0.837
      },
    })
    if (!tufts.attributes.position.count) tufts = null
  }
  const result = { g, tufts }
  rendered.set(src, result)
  if (src.userData.shared) {
    g.userData.shared = true
    if (tufts) tufts.userData.shared = true
    const reclaim = () => {
      g.dispose()
      tufts?.dispose()
      src.removeEventListener('dispose', reclaim)
      rendered.delete(src)
    }
    src.addEventListener('dispose', reclaim)
  }
  return result
}
export function naturalist(r) {
  const def = coats[r.name]
  if (!def || (!r.opt.profile && r.opt.motion === false)) return
  const native = r.mixer && r.raw.parent
  if (native) r.mixer.setTime(0)
  r.body.updateWorldMatrix(true, true)
  r.body.updateMatrixWorld(true)
  const parts = []
  r.body.traverse((m) => {
    if (m.isMesh) parts.push(m)
  })
  parts.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count)
  for (const [i, m] of parts.entries()) {
    const [, , , grain, kind, rough, fill] = def
    const { g, tufts } = shell(r, m, def, i === 0)
    m.geometry = g
    const mat = m.material
    if (r.name === 'giraffe2') mat.side = T.DoubleSide
    if (!mat.map) continue
    mat.flatShading = false
    mat.roughness = rough
    mat.map.anisotropy = lite ? 4 : 8
    const bare = kind === 'wet' || kind === 'hide' || kind === 'plates'
    finishSurface(m, [grain, bare ? 0.715 : 0.906, bare ? 0.00121 : 0.000526, fill], r.h, channels[kind])
    tone(m, r.name)
    if (tufts) {
      const layer = furMaterial()
      layer.map = mat.map
      layer.color.copy(mat.color)
      layer.alphaTest = mat.alphaTest
      layer.roughness = rough
      const fur = m.isSkinnedMesh ? new T.SkinnedMesh(tufts, layer) : new T.Mesh(tufts, layer)
      if (m.isSkinnedMesh) {
        fur.bind(m.skeleton, m.bindMatrix)
        fur.frustumCulled = false
      }
      fur.receiveShadow = true
      m.add(fur)
    }
  }
  portraits(r, parts)
  ornaments(r, parts)
}
