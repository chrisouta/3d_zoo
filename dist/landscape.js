import { frames, projection } from './delta.js'
import { altitude } from './basin.js'
import { woods } from './arboretum.js'
import { ranges } from './ranges.js'
import { mirrorMap, mirrorMatrix, mirrorStrength, mirrorHeight } from './optics.js'
import * as T from './three.module.min.js'
import {
  PI,
  TAU,
  mix,
  clamp,
  smooth,
  fb,
  rng,
  geometry,
  mesh,
  texture,
  colorMap,
  lite,
  time,
  night,
} from './space.js'
import { meadow, thatch, Nursery } from './garden.js'
const hillsCache = {}
export const waterLine = -0.61
export function landForm(i) {
  const polar = i === 8,
    marsh = i === 1 || i === 11 || i === 15
  const basins = [
    [[9.7, -14.6, 12.44, 8.05]],
    [
      [1, -12, 10.2, 7.3],
      [19, -13, 11, 8],
      [-21, -23, 12, 9],
    ],
    [
      [-9, -16, 4.3, 4.1],
      [16, -15, 7, 6],
    ],
    [
      [-22, -13, 6.5, 5.2],
      [17, -12, 8, 6],
    ],
    [],
    [],
    [],
    [],
    [
      [-21, -18, 10, 6.1],
      [-6, -16, 6, 5.6],
      [7, -15, 6, 5.5],
      [24, -14.1, 10, 6],
    ],
    [
      [-20, -16, 11, 8],
      [-1, -13, 9, 7],
      [20, -16, 11.5, 7],
    ],
    [
      [10, -18, 8, 6],
      [-18, -18, 5, 5],
      [15.41, -8.31, 2.34, 3.29],
    ],
    [
      [11, -12, 10, 6],
      [24, -15, 11, 9],
    ],
    [
      [14, -22, 10, 6.1],
      [-23, -17, 7, 3.72],
    ],
    [
      [-27, -20, 5, 12],
      [22, -16, 9, 7.15],
    ],
    [
      [-2, -21, 15, 6.5],
      [18, 18, 11, 7],
    ],
    [
      [-13, -19, 12, 7],
      [13, -13, 10, 8],
      [2, 20, 19, 6],
    ],
    [
      [16, -19, 13, 8],
      [-15, -18, 6, 5],
      [12, 20, 9, 7],
    ],
  ][i]
  const ridges = {
    12: [-6.7, 17.5],
    13: [-16.5, 1.67, 18.5],
    14: [-11, 4, 21],
    15: [-2.5, 26],
    16: [-13, 10],
    1: [-11, 10],
    2: [-20.61, -11.71, 0.5, 16.5],
    3: [-15, -1.05, 5, 16.5],
    8: [-12, 0, 14],
    9: [-11, 11],
    10: [-14, 1, 12.44, 18.33],
    11: [-20.28, -8.63, 4],
  }
  const ledges = ridges[i] || []
  const salt = 174 * i
  const f = frames[i]
  const terrace = i === 13 || i === 14
  const positive = i === 0 || i === 12 || i === 13 || i === 14 || i === 15 || i === 16 || i === 3 || i === 1
  function floor(x, z) {
    if (z > 0) {
      if (z < 3) return -0.17
      if (polar) {
        let y = -0.235 + (fb(x * 0.37, z * 0.24) - 0.46) * 0.294
        y -= (1 - smooth(6.5, 11.5, Math.abs(x))) * 2.26
        y -= smooth(26, 32.15, Math.abs(x)) * 1.67
        y -= smooth(8.64, 12.86, z) * 2.21
        // Tidal channels are cut between two temperate headlands.
        const x0 = Math.abs(x + (x < 0 ? 20.56 : -18.12))
        y -= smooth(2.45, 0.96, x0) * smooth(x < 0 ? 8.02 : 7.65, x < 0 ? 9.18 : 8.81, z) * 1.13
        return y
      }
      if (positive) {
        let a = fb(0.089 * x + salt, 0.136 * z)
        let steps = smooth(0.32, 0.63, a) * smooth(6, 18, z)
        let h = -0.36 + (a - 0.45) * 0.46 + steps * (terrace ? 2.36 : i === 16 ? 1.95 : 0.74)
        for (let [u, w, rx, rz] of basins)
          if (w > 0)
            h -= smooth(1.17, 0.53, Math.hypot((x - u) / rx, (z - w) / rz) + (a - 0.48) * 0.36) * 1.23
        return h
      }
      let q = z - 3,
        shape = fb(0.17 * x + salt, 0.16 * z)
      let y = -0.15 + 0.65 * shape * smooth(0, 3, q) - smooth(3 + shape * 2, 9 + shape * 5, q) * 2.6
      if (i === 0 || i === 2 || i === 8 || i === 10) y -= 0.68 * smooth(3.3, 1.93, Math.abs(x))
      return y
    }
    let d = -z,
      blend = smooth(2.8, 5, d),
      a = fb(x * 0.147 + salt, z * 0.136)
    let y = -0.24 + (a - 0.52) * (0.14 + smooth(14, 27, d) * 1.4)
    y +=
      smooth(18, 63, d) * (1.3 + fb(0.06 * x, 0.05 * z + salt) * 8) * (i === 0 ? 0.57 : 1) +
      smooth(53, 107, d) * 13 * fb(x * 0.1, z * 0.1)
    y += smooth(29.5, 38, Math.abs(x)) * (a + 0.68) * smooth(2.8, 14, d)
    if (terrace || i === 12 || i === 16) {
      const hd = fb(x * 0.058 + i, z * 0.072)
      y +=
        smooth(3.8, 11, d) *
        (smooth(0.33, 0.684, hd) + (terrace ? smooth(0.4, 0.71, a) * 1.4 : 0)) *
        (i === 13 ? 1.96 : 1.227)
    }
    for (const e of ledges) y += smooth(2.6, 0, Math.abs(x - e)) * smooth(4, 9, d) * (1.4 + 0.6 * a)
    for (const [a0, b, w, h] of basins) {
      if (Math.abs(a0 - x) > w * 1.6 || Math.abs(b - z) > h * 1.6) continue
      let depth = Math.hypot((x - a0) / w, (z - b) / h) + (a - 0.5) * 0.47
      y -= smooth(1.21, 0.48, depth) * (polar ? 2.6 : 1.18)
    }
    return mix(-0.33, y, blend)
  }
  // Gentle landings let hooves and feet meet the slope. A narrow shelf at
  // the margin of the wetland sits a few centimetres below the surface.
  const pads = []
  if (i >= 12 || i === 0 || i === 8) {
    for (const e of ranges[i]) {
      const { x, z, id } = e
      if ((i === 0 && z < 0) || (i === 8 && id !== 'hare') || e.opt.flight) continue
      const r =
        {
          asian: 3.527,
          emu: 3.72,
          donkey: 2.34,
          yak: 2.24,
          deer: 1.83,
          kangaroo: 1.72,
          alligator: 2.214,
          ostrich: 1.49,
          panda: 1.553,
        }[id] || 0.918
      for (let [a, w] of [[x, z], ...e.herd]) {
        const special = {
          shoveler: -0.664,
          redhead: -0.679,
          tundraswan: -0.723,
          goose: -0.57,
          alligator: -0.539,
        }
        let top = special[id] ?? Math.max(-0.383, floor(a, w))
        if (i === 13) top += id === 'goat' ? 0.357 : 0
        if (id === 'meerkat' || id === 'quail') top += 0.326
        pads.push([a, w, r, top])
      }
    }
  }
  // Keep the entire footprint, including outstretched forelegs, level
  // with the resting surface. At the shoreline a centre-only height
  // sample would bury the front feet while leaving the hind feet aloft.
  if (i < 12) {
    const support = {
      buffalo: 2.61,
      gazelle: 1.55,
      giraffe: 3.37,
      zebra: 2.37,
      rhino: 3.19,
      wildebeest: 2.38,
      eleaf: 4.83,
      lion: 2.44,
      hyena: 1.92,
      cheetah: 2.14,
      leopard: 2.11,
      tiger: 2.58,
      gorilla: 1.97,
      lemur: 1.21,
      macaque: 1.24,
      capybara: 1.57,
      jaguar: 3.02,
      walrus: 2.88,
      seal: 1.94,
      emperor: 1.97,
      afpeng: 1.11,
      littlepeng: 0.76,
      moose: 3.27,
      brown: 2.37,
      wolf: 1.92,
      redpanda: 1.41,
      fox: 1.72,
      dromedary: 2.98,
      bison: 2.79,
      hog: 1.74,
    }
    for (const { id, x, z, herd } of ranges[i] || []) {
      const radius = support[id]
      if (!radius) continue
      const top = Math.max(-0.34, Math.min(0.03, floor(x, z)))
      for (const [a, b, , scale = 1, other] of [[x, z], ...herd]) {
        const h =
          id === 'afpeng' || id === 'littlepeng' || id === 'emperor' || id === 'walrus'
            ? top
            : Math.max(-0.36, Math.min(0.046, floor(a, b)))
        const width = other === 'giraffe2' ? 4.21 : other === 'chick' ? 1.92 : radius * scale
        pads.push([a, b, width, h])
      }
    }
  }
  function ground(x, z) {
    let y = floor(x, z)
    if (i === 8 && z < 0 && x < -18) {
      // Pack the snow under the walking circuit. Preserve the slope to
      // the ice shelf beyond it, without a ridge beneath the hind feet.
      const distance = Math.hypot((x + 24) / 4.21, (z + 7.52) / 3.29)
      y = mix(y, -0.244, smooth(1.23, 0.86, distance))
    }
    for (const [a, b, r, h] of pads) {
      if (Math.abs(a - x) > r + 1.9 || Math.abs(z - b) > r + 1.9) continue
      y = mix(y, h, smooth(r + 1.23, r * 0.631, Math.hypot(x - a, z - b)))
    }
    const margin = smooth(29.3, 42, Math.abs(x)),
      rear = smooth(26, 42, -z),
      front = smooth(positive ? 21.8 : 12, positive ? 29 : 20, z)
    const weight = Math.max(margin, rear, front)
    if (!weight && z < -4.47 && z > -17 && Math.abs(x) < 26) return y
    const [u, w] = f.world(x, z),
      track = projection(u, w)
    const base = weight ? altitude(u, w, undefined, track) - f.y - 0.14 : 0
    let h = mix(y, base - weight * 0.493, weight)
    if (track) h = Math.min(h, track.h - f.y - 0.19 + Math.max(0, track.dist - 3.12) * 0.49)
    return h
  }
  return { ground, polar, marsh, basins, ledges }
}
function landMat(label) {
  if (hillsCache[label]) return hillsCache[label]
  const ice = label === 'snow',
    dry = label === 'dry'
  // The source photographs show autumn litter. Regrade them as living turf.
  const turf = `
   float leaf=dot(topsoil,vec3(.2126,.7152,.0722)),chip=dot(stones,vec3(.2126,.7152,.0722));
   topsoil=mix(topsoil,leaf*vec3(.66,1.12,.36),.8);
   stones=mix(stones,chip*vec3(1.06,1.,.66),.62);
  `
  let tex = colorMap(ice ? 'snow_02.jpg' : dry ? 'sparse_grass.jpg' : 'leafgrass')
  const path = ice ? 'rock_path.jpg' : dry ? 'sand_02.jpg' : 'aerial_grass_rock.jpg'
  const dust = colorMap(path),
    mud = colorMap('pebbles')
  const m = new T.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.96, side: T.DoubleSide })
  m.customProgramCacheKey = () => label
  m.onBeforeCompile = (s) => {
    s.uniforms.grit = { value: dust }
    s.uniforms.silt = { value: mud }
    s.vertexShader =
      'attribute vec2 biomes; varying vec2 vField;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvField=biomes;')
    s.fragmentShader =
      'uniform sampler2D grit, silt; varying vec2 vField;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
   vec3 topsoil=texture2D(map,vMapUv).rgb;
   vec3 stones=texture2D(grit,vMapUv*.83+vec2(.17,.5)).rgb;
   vec3 bank=texture2D(silt,vMapUv*1.3).rgb;
   vec3 wide=texture2D(map,vMapUv*.247).rgb;
   topsoil*=.75+wide*.78;
   ${ice || dry ? '' : turf}
   float erosion=smoothstep(.18,.91,vField.x+stones.g*.27-topsoil.b*.15);
   diffuseColor.rgb*=mix(mix(topsoil,stones,erosion),bank,vField.y);
  `,
      )
  }
  m.userData.shared = true
  return (hillsCache[label] = m)
}
export function slope(root, i, ground, side, far = false) {
  const mat = landMat(
    i === 8 && side > 0
      ? 'dry'
      : side < 0 && (i === 0 || i === 11 || i === 12)
        ? 'dry'
        : i === 8
          ? 'snow'
          : 'green',
  )
  let p = [],
    ix = [],
    u = [],
    c = [],
    field = [],
    ice = i === 8 && side < 0,
    dry = (side < 0 && (i === 0 || i === 11 || i === 12)) || (i === 8 && side > 0)
  let nx = far ? 56 : lite ? 102 : i === 8 && side > 0 ? 314 : 174,
    nz = far ? 28 : side > 0 ? (i === 8 ? 69 : 42) : lite ? 61 : 96
  for (let j = 0; j <= nz; j++) {
    const z = (side * (side > 0 ? 30 : 43) * j) / nz
    const extent = 42.34
    for (let a = 0; a <= nx; a++) {
      let x = extent * ((a * 2) / nx - 1),
        y = ground(x, z)
      let d = fb(x * 0.36 + 10, z * 0.24 + 15),
        m = fb(x * 0.17 + 77, z * 0.13),
        wet = smooth(-0.35, -0.59, y)
      let color = ice
        ? new T.Color(1.04, 1.15, 1.25)
        : dry
          ? new T.Color(1.74, 1.51, 1.033)
          : new T.Color(0.98, 1.11, 0.79)
      color.multiplyScalar((0.83 + d * 0.61) * (1 - wet * 0.54))
      if (!ice) color.lerp(new T.Color(0.98, 1.13, 0.78), (dry ? 0.26 : 0.54) * smooth(0.44, 0.7, m))
      p.push(x, y, z)
      u.push(x / 4.6, z / 4.6)
      c.push(color.r, color.g, color.b)
      field.push(
        ice
          ? smooth(0.57, 0.78, d) + smooth(2, 14, y) * 0.42
          : smooth(0.27, 0.62, m * 0.6 + d * 0.4) + wet * 0.6,
        wet,
      )
      if (a && j) {
        let k = j * (nx + 1) + a
        if (side < 0) ix.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1)
        else ix.push(k - nx - 2, k, k - nx - 1, k - nx - 2, k - 1, k)
      }
    }
  }
  const g = geometry({ p, c, ix, u })
  g.setAttribute('biomes', new T.Float32BufferAttribute(field, 2))
  g.userData.grid = { nx, nz }
  return mesh(root, g, mat, 0, 0, 0, false, true)
}

// Each slope cell splits from its first vertex to the opposite corner.
// Interpolate the rendered Float32 triangle, including on the coarser mobile grid.
function slopeHeight({ geometry }, x, z) {
  const { nx, nz } = geometry.userData.grid
  const p = geometry.attributes.position
  const row = nx + 1
  const ix = clamp(Math.floor(((x - p.getX(0)) * nx) / (p.getX(nx) - p.getX(0))), 0, nx - 1)
  const iz = clamp(Math.floor((z * nz) / p.getZ(row * nz)), 0, nz - 1)
  const a = iz * row + ix
  const u = (x - p.getX(a)) / (p.getX(a + 1) - p.getX(a))
  const w = (z - p.getZ(a)) / (p.getZ(a + row) - p.getZ(a))
  const b = u > w ? a + 1 : a + row
  return p.getY(a) * (1 - Math.max(u, w)) + p.getY(b) * Math.abs(u - w) + p.getY(a + row + 1) * Math.min(u, w)
}

export function ripple(
  root,
  x,
  y,
  z,
  width,
  depth,
  tone = 0x486558,
  alpha = 0.92,
  events = [],
  watershed = null,
) {
  const disturbances = events
    .map(([a, b, rx, rz, deg], j) => {
      const A = (deg * PI) / 180,
        s = Math.sin(A),
        c = Math.cos(A)
      const point = [a - x, b - z, c, s, -s, c, rx, rz].map((v) => v.toFixed(5))
      return `{
    vec2 separation=mat2(${point.slice(2, 6)})*(surfacePoint-vec2(${point.slice(0, 2)}));
    vec2 span=vec2(${point.slice(6)});
    float travel=(length(separation/span)-1.)*span.x;
    float radius=mod(.662*t+${(j * 0.691).toFixed(3)},2.76);
    float offset=travel-radius+.12*flow.y;
    float band=exp(-6.*offset*offset)*smoothstep(-.19,.03,travel)*(1.-smoothstep(.612,2.74,travel));
    float wave=cos(offset*22.)*(.36+.64*rough.x)*band;
    d+=wave*normalize(separation+vec2(.001))*.32;
    foam+=max(0.,wave)*.17*(.5+.976*flow.y);
   }`
    })
    .join('\n')
  const normal = texture('materials/pebbles_n.jpg', { normal: true })
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      coast: { value: watershed?.coast },
      bankShadow: { value: watershed?.shade },
      mirrorMap,
      mirrorMatrix,
      mirrorStrength,
      mirrorHeight,
      t: time,
      normalTex: { value: normal },
      deep: { value: new T.Color(tone) },
      opacity: { value: alpha },
      evening: night,
    },
    vertexShader: `varying vec3 pos; varying vec2 surfacePoint;
   void main(){surfacePoint=vec2(position.x,-position.y); vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `
    uniform sampler2D coast,bankShadow,mirrorMap; uniform mat4 mirrorMatrix; uniform float mirrorStrength,mirrorHeight; uniform float t,opacity,evening;uniform vec3 deep;uniform sampler2D normalTex;
    varying vec3 pos;varying vec2 surfacePoint;
    void main(){
     vec2 q=pos.xz;
     vec2 rough=texture2D(normalTex,q*vec2(.12,.32)+vec2(.016,.003)*t).rg;
     vec2 flow=texture2D(normalTex,q*vec2(.07,.18)-vec2(.011,.013)*t).gr;
     vec2 d=(rough+flow-1.)*.49;
     d+=.036*vec2(sin(q.x*12.+t*2.+q.y),cos(q.y*22.+q.x*3.-t*2.3));
     float foam=0.;
     ${disturbances}
     vec3 n=normalize(vec3(d.x,1.,d.y)),v=normalize(cameraPosition-pos);
     float fres=pow(1.-clamp(dot(n,v),.04,1.),4.);
     vec3 sky=mix(vec3(.38,.56,.64),vec3(.81,.85,.92),.53+.42*sin(q.x*.71+q.y*.19));
     vec4 r=mirrorMatrix*vec4(pos,1.);
     vec2 uv=.5+.5*r.xy/max(.01,r.w)+d*.089;
     float fade=smoothstep(0.,.054,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
     vec3 echo=texture2D(mirrorMap,clamp(uv,vec2(0.),vec2(1.))).rgb;
     vec3 col=mix(deep*(.82+flow.r*.36),sky*.67,.065+fres*.37);
     if(abs(mirrorHeight-pos.y)<.008)col=mix(col,echo*.82+.022,fade*(.38+fres*.54)*mirrorStrength);
     float aerial=smoothstep(48.,199.,cameraPosition.y);
     if(aerial>.01){
      float a=texture2D(normalTex,q*.007).g;
      float b=texture2D(normalTex,q*.075).r;
      float brush=texture2D(normalTex,vec2(q.x*.019+q.y*.017,q.y*.057-q.x*.03)).g;
      vec3 paint=mix(vec3(.014,.122,.168),vec3(.031,.271,.313),.27+.54*a+.18*brush);
      ${
        watershed
          ? `
      vec2 uv=clamp(q/786.+.5,.001,.999);
      float depth=51.-texture2D(coast,uv).r*61.;
      depth+=4.41*(brush-.5)+3.6*(a-.5)+1.4*(b-.5);
      float falloff=smoothstep(328.,380.,max(abs(q.x),abs(q.y)));
      depth=mix(depth,54.,falloff);
      float shallows=1.-smoothstep(-2.,30.,depth);
      float wash=1.-smoothstep(-1.,8.,abs(depth-1.42));
      float shadeAtBank=texture2D(bankShadow,q/852.+.5).r;
      paint=mix(vec3(.005,.055,.091),paint,1.-smoothstep(15.,87.,depth)*.91);
      paint=mix(paint,vec3(.059,.397,.355),shallows*.84);
      paint=mix(paint,vec3(.33,.638,.48),wash*.49);
      paint+=vec3(.185,.24,.218)*pow(wash,3.)*smoothstep(.38,.57,b);
      paint*=.46+.54*shadeAtBank;
      `
          : ''
      }
      paint*=.716+.344*b+.17*brush+.089*a;
      col=mix(col,paint,aerial);
     }
     float glint=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.72,.67,.49)))),310.);
     col+=vec3(1.,.84,.45)*glint*2.+vec3(.56,.69,.76)*foam;
     gl_FragColor=vec4(col*mix(vec3(1.),vec3(.12,.18,.29),evening),opacity);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  })
  const plane = new T.PlaneGeometry(width, depth)
  const node = mesh(root, plane, m, x, y, z, false, false)
  node.rotation.x = -PI / 2
  node.userData.water = true
  node.renderOrder = 2
  return node
}
export function outdoor(root, i, full = true) {
  const { ground, polar, marsh, ledges, basins } = landForm(i)
  const r = rng(61402 + 199 * i),
    nursery = new Nursery(root, polar)
  const paths = []
  for (let { x, z, opt, herd } of ranges[i] || []) {
    paths.push([x, z, opt.walk ? 5.25 : 1.64])
    for (let [a, b] of herd) paths.push([a, b, 0.95])
  }
  function clear(x, z, size) {
    {
      let [u, w] = frames[i].world(x, z),
        p = projection(u, w)
      if (p && p.dist < p.part.path.r + (p.part.path.zone === i ? 0.96 : 2.08) + size) return true
    }
    for (let [a, b, w] of paths) {
      if (Math.abs(x - a) > w + size) continue
      if (Math.abs(z - b) < w + size || (i === 1 && z > b && z < -3.45)) return true
    }
    return false
  }
  const dry = i === 0 || i === 11 || i === 12,
    cold = i === 10 || i === 13 || i === 14,
    tropic = i === 3 || i === 15 || i === 16
  const back = slope(root, i, ground, -1)
  const front = slope(root, i, ground, 1)
  const surfaceHeight = (x, z) => slopeHeight(z < 0 ? back : front, x, z)
  const wakes = {
    1: [
      [-0.52, -8.11, 0.65, 1.66, -54],
      [4.7, -12.7, 0.56, 1.44, -75],
      [-4.1, -14, 0.47, 1.22, 33],
      [20.4, -6.9, 0.47, 2.14, -72],
    ],
    3: [
      [-20.79, -14.66, 0.81, 1.02, 18],
      [-20.21, -14.12, 0.69, 0.59, 27],
    ],
    8: [
      [-20, -16, 0.61, 1.12, 21],
      [22, -13, 0.63, 0.8, -62],
    ],
    10: [
      [15.31, -6.52, 0.168, 0.424, 146],
      [14.31, -7.81, 0.14, 0.314, -128],
    ],
    11: [
      [14.1, -7.69, 0.151, 0.163, 0],
      [17.51, -9.16, 0.131, 0.153, 0],
    ],
  }
  if (basins.length)
    ripple(root, 0, waterLine, -5, 74, 54, polar ? 0x225463 : marsh ? 0x405a4d : 0x3c5345, 0.935, wakes[i])
  const tint = () => (polar ? (r() < 0.52 ? 0xd5e6fb : 0xa3b7d1) : r() < 0.5 ? 0xe9d4bd : 0xddd5c5)
  function rock(x, z, w, h, d, high = 0, kind) {
    if (clear(x, z, Math.max(w, d) * 0.51) || (i === 10 && Math.abs(x - 15.3) < 2.1 && z > -9)) return
    let y = ground(x, z)
    if (!kind && polar) kind = w > 7 ? 'ridge' : w > 3 ? 'coast' : 'flint'
    if (!kind) kind = w > 9 ? 'bluff' : w > 3 ? (r() < 0.5 ? 'flint' : 'stone') : 'rocks'
    nursery.rock(
      kind,
      x,
      y + h * (0.144 + high),
      z,
      w,
      h,
      d,
      r(0, TAU),
      tint(),
      r(-0.24, 0.24),
      r(-0.15, 0.15),
      kind === 'rocks' ? Math.floor(r(0, 4)) : 0,
      h > 0.47 && z > -42,
    )
  }
  function kindRadius(k) {
    return k?.startsWith('shrub') ? 0.07 : 0.65
  }
  function tree(x, z, s, h = 1, force) {
    let y = ground(x, z)
    if (y < -0.48 || clear(x, z, kindRadius(force)) || (i === 10 && Math.abs(x - 15.3) < 2.5 && z > -9))
      return
    if (i === 0 && z < -27 && x > -29 && x < 16) return
    let oaks = dry ? ['acacia', 'acacia2'] : ['oak', 'oak2']
    const kind = force || (cold || polar ? (r() < 0.57 ? 'cedar' : 'pine') : oaks[r() < 0.5 ? 0 : 1])
    if (kind === 'cedar') s *= 0.72
    if (kind === 'pine') s *= 1.35
    let c = new T.Color().setRGB(r(0.68, 0.96), r(0.51, 0.83), r(0.52, 0.79))
    if (dry && kind.startsWith('acacia')) c.multiply(new T.Color(1.185, 0.846, 0.724))
    nursery.plant(kind, x, y - 0.048, z, s, r(0, TAU), c, s * h, s, !polar && z > -46 && s > 0.42)
  }
  if (!polar)
    for (const side of [1, -1]) {
      for (let k = 0; k < 7; k++) {
        const x = side * r(32, 36),
          z = -r(6, 24)
        tree(x, z, r(0.85, 1.45))
        rock(x + side, z, r(2, 4), r(1, 3), r(3, 6))
      }
    }
  for (let k = 0; k < (lite ? 10 : 21); k++) {
    const x = r(-34, 34),
      z = r(-37, -27),
      t = r(5, 15)
    rock(x, z, t, r(2.8, polar ? 11 : 6.2), t * 0.75)
  }
  if (polar) {
    // The tall shoulders at each end close the view into the planting of the neighbouring halls.
    const spur = rng(86126)
    for (let side of [-1, 1])
      for (let k = 0; k < 16; k++) {
        const z = -spur(7.3, 38),
          x = side * (34 + 0.22 * -z - spur(0.14, 3.72))
        const h = spur(5.13, 14.8) * smooth(2, 17, -z)
        rock(x, z, spur(4.2, 11), h, spur(5.6, 12), 0.18, k % 2 ? 'coast' : 'ridge')
      }
    for (let k = 0; k < 28; k++) rock(r(-41, 41), -r(19, 35), r(6, 14), r(3, 8.75), r(3.5, 10), 0.02)
  } else {
    // Tall growth closes the edges. Short grasses keep the centre of the range open.
    const wood = woods(root)
    const B = rng(i + 684)
    for (let n = 0; n < 22; n++) {
      const x0 = B(-34, 34),
        z0 = -B(26, 36),
        h = B(4.22, 12.48)
      for (let j = 0; j < 13; j++) {
        const x = x0 + B(-7, 7),
          z = z0 + B(-6, 6)
        const growth = dry
          ? j % 5 === 0
            ? 'oak2'
            : 'acacia'
          : cold
            ? j % 2
              ? 'cedar'
              : 'pine'
            : j % 2
              ? 'oak2'
              : 'oak'
        if (dry && j > 4) continue
        if (clear(x, z, Math.max(3.21, h * 0.62))) continue
        wood.tree(
          growth,
          x,
          ground(x, z) - 0.34,
          z,
          h * B(0.47, 1.16) * (dry ? (x > -22 && x < 11 ? 0.41 : 0.79) : 1),
          B(0.77, 1.4) * (j % 2 ? 1 : -1),
          new T.Color(B(0.67, 1.27), B(0.56, 0.973), B(0.57, 0.96)),
        )
      }
    }
    wood.finish()
    for (let k = 0; k < (lite ? 4 : dry ? 8 : 13); k++)
      tree(r(-36, 36), -r(28, 34), r(0.74, 1.39), r(0.83, 1.46))
    if (i === 0) {
      for (let [x, z, s] of [
        [-24, -10, 1.14],
        [-18, -22, 0.754],
        [2.7, -22, 1.02],
        [17, -28, 0.73],
        [24.8, -19, 1.08],
        [30, -8, 0.9],
        [-33, -7, 1.28],
      ])
        tree(x, z, s, 1.045 + 0.26 * Math.sin(x))
      for (let [x, z, w, h, d] of [
        [-18, -16, 5, 3.1, 4],
        [-18.7, -12, 2.4, 1.3, 2],
        [3, -22, 5.2, 2.6, 3.1],
        [27, -21, 11, 4.8, 6],
        [22, -9, 2.4, 1.1, 1.9],
        [-4, -6, 1, 0.57, 0.8],
      ])
        rock(x, z, w, h, d)
    } else {
      for (let k = 0; k < (lite ? 6 : 16); k++) tree(r(-35, 35), -r(19, 30), r(0.84, 1.26))
    }
  }
  for (let x0 of ledges) {
    for (let k = 0; k < 13; k++) {
      let z = -r(7, 30),
        x = x0 + r(-1, 1)
      rock(x, z, r(2, 4.2), r(1.1, 3.6), r(3, 6))
      if (!polar && k % 3 === 0) tree(x, z, r(0.65, 1.05))
    }
    for (let k = 0; k < 4; k++) rock(x0 + r(-0.5, 0.5), -r(4.9, 6.8), r(1.7, 3.5), r(1, 2.1), r(2, 3.6))
  }
  if (full) {
    for (let [a, b, w, d] of basins)
      for (let k = 0; k < (polar ? 28 : 21); k++) {
        let t = r(0, TAU),
          s = r(0.19, 1.44)
        rock(a + Math.cos(t) * w * 0.9, b + Math.sin(t) * d * 0.89, s * 1.5, s * 0.76, s)
      }
    for (let j = 0; j < 65; j++) {
      const x = r(-35, 35),
        z = -r(3.35, 5.45),
        s = Math.pow(r(), 3) * 0.77 + 0.1
      rock(x, z, s, s * 0.71, s * 0.86)
    }
    if (!polar) {
      for (let j = 0; j < (lite ? 36 : 80); j++) {
        const x = r(-35, 35),
          z = j < 23 ? -r(3.3, 4.86) : -r(16, 33),
          s = r(0.38, 1.36) * (z > -6 ? 0.48 : 1)
        tree(x, z, s, r(0.75, 1.22), tropic && j % 3 === 0 ? 'pachira' : r() < 0.45 ? 'shrubb' : 'shrub')
      }
      for (let j = 0; j < (lite ? 24 : 90); j++) {
        const x = r(-35, 35),
          z = -r(3.56, 5.38)
        let l = r(0.25, 0.91)
        if (clear(x, z, 0.18)) continue
        nursery.rock(
          'grass',
          x,
          ground(x, z) + l * 0.28,
          z,
          l * 1.5,
          l * 0.72,
          l * 1.4,
          r(0, TAU),
          dry ? 0xedd990 : 0xcbeaa9,
          0,
          0,
          j % 3,
          false,
        )
      }
      meadow(root, ground, i, 11701 + i, clear)
      thatch(root, ground, i, clear)
    }
  }
  if (!polar) {
    const B = rng(i + 568),
      meadow = woods(root)
    for (let j = 0; j < 278; j++) {
      const pos = B(-32, 32)
      if (Math.abs(pos) < 3.48 && (i === 0 || i === 10 || i === 2)) continue
      let z = B(4.3, 10.8),
        y = ground(pos, z)
      if (y < -0.84 || clear(pos, z, j % 7 ? 0.72 : 3.52)) continue
      let h = B(0.49, 2.08)
      if (j % 7 === 0)
        meadow.tree(j % 3 ? 'oak2' : 'cedar', pos, y - 0.38, z, h * B(1.8, 4.41), B(0.89, 1.39), 0xb4bd94)
      else meadow.tree(j % 2 ? 'shrub' : 'shrubb', pos, y - 0.19, z, h, 1.2, 0xcad29e)
      if (j % 6 === 0) {
        const s = B(0.36, 2.52)
        nursery.rock(
          'rocks',
          pos,
          y + s * 0.17,
          z,
          s,
          s * 0.77,
          s * 1.49,
          B(0, TAU),
          0xe0d3c5,
          0,
          0,
          j % 4,
          false,
        )
      }
    }
    meadow.finish()
    if (i === 0 || i === 1 || i >= 12 || i === 3)
      for (let n = 0; n < (lite ? 68 : 176); n++) {
        const x = B(-32, 32),
          z = B(5, 24),
          y = ground(x, z)
        if (clear(x, z, 1.76) || y < -0.72) continue
        const h = B(0.51, 1.49)
        if (n % 4 === 0) rock(x, z, h * 2.71, h * 2.316, h * 2)
        else if (n % 4 === 1) tree(x, z, h * 0.657, 1.137)
        else if (n % 4 === 2) tree(x, z, h, 1, tropic ? 'pachira' : 'shrub')
        else
          nursery.rock(
            'grass',
            x,
            y + h * 0.31,
            z,
            h * 2,
            h,
            h * 2,
            B(0, TAU),
            dry ? 0xf8d486 : 0xdce5a7,
            0,
            0,
            n % 3,
            false,
          )
      }
    for (let j = 0; j < (full ? 22 : 9); j++) {
      let x = r(-31, 31),
        z = r(4.2, 7.2)
      if (Math.abs(x) < 4.8 || Math.abs(x + 25) < 4 || Math.abs(x - 24) < 4) continue
      tree(x, z, r(0.54, 0.93), 1.24, j % 5 === 0 && z > 5.7 ? 'acacia' : 'shrub')
    }
  }
  return { ready: nursery.finish(), ground, surfaceHeight }
}
