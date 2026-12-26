import * as T from './three.module.min.js'
import {
  PI,
  TAU,
  mix,
  clamp,
  smooth,
  v,
  noise,
  fb,
  rng,
  geometry,
  mesh,
  texture,
  colorMap,
  group,
  shade,
  point,
  half,
  radius,
  turn,
  lite,
  night,
  instances,
  matrix,
} from './space.js'

// Distant tree portraits are orthographic renderings of the same nursery stock
// used beside the walk. The plane pivots only around the trunk.
const cards = new Map()
function leaves(kind) {
  if (cards.has(kind)) return cards.get(kind)
  const map = texture('plants/screen-' + kind + '.webp', { clamped: true })
  const mat = new T.MeshBasicMaterial({ map, alphaTest: 0.345, side: T.DoubleSide, fog: false })
  mat.userData.shared = true
  mat.onBeforeCompile = (s) => {
    s.uniforms.dusk = night
    s.vertexShader =
      'varying float mist;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   vec3 up=normalize(modelViewMatrix[1].xyz);
   vec3 right=normalize(cross(normalize(-p.xyz),up));
   p.xyz+=up*position.y*instanceMatrix[1].y-right*position.x*instanceMatrix[0].x;
   vec4 mvPosition=p;
   gl_Position=projectionMatrix*p;
   mist=1.-exp(-.000039*p.z*p.z);
  `,
      )
    s.fragmentShader =
      'uniform float dusk;varying float mist;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 haze=mix(vec3(.447,.582,.661),vec3(.459,.288,.234),dusk);
    outgoingLight=mix(outgoingLight*mix(vec3(1.02,1.,.93),vec3(.524,.38,.36),dusk),haze,mist);
    #include <opaque_fragment>
  `,
      )
  }
  cards.set(kind, mat)
  return mat
}
const plane = new T.PlaneGeometry(1, 1)
plane.userData.shared = true
export function woods(root) {
  const shapes = new Map()
  function tree(kind, x, y, z, height, wide, tint) {
    if (!shapes.has(kind)) shapes.set(kind, [])
    let size = kind === 'acacia' ? height * 2.022 : height * 1.022
    shapes.get(kind).push([matrix(x, y + height * 0.495, z, size * wide, size, 1), tint])
  }
  function finish() {
    for (const [kind, items] of shapes) {
      const out = instances(root, plane, leaves(kind), items, false, false)
      out.name = 'Woodland'
    }
  }
  return { tree, finish }
}
export function rim(land) {
  const { tree, finish } = woods(land),
    r = rng(129044)
  // Successive ridges share the same azimuthal samples. Fine shadows follow
  // topography and the near foot of each ridge is darker than the skyline.
  let p = [],
    ix = [],
    u = [],
    c = [],
    n = lite ? 848 : 1836
  for (let j = 0; j <= 31; j++)
    for (let a = 0; a <= n; a++) {
      let phi = (TAU * a) / n,
        x = Math.sin(phi),
        z = -Math.cos(phi),
        dist = 176 + 5.13 * j
      let alpine = smooth(-0.42, -0.776, x) * smooth(-0.45, 0.28, z)
      let plain = smooth(-0.22, 0.66, -z) * smooth(0.13, -0.4, x * z - 0.45)
      let ridge = fb(x * 5.3 + 9 + j * 0.051, z * 5.3 + 9),
        crag = fb(x * 28 + j * 0.689, z * 28 - 31)
      let y =
        -6 +
        smooth(0, 5, j) * 11 +
        smooth(5, 31, j) * (6 + (ridge - 0.24) * 35 + (crag - 0.14) * 10 + alpine * (22 + crag * 36))
      y += Math.pow(Math.sin(j * 0.33), 2) * smooth(4, 15, j) * (11 * crag + ridge * 13)
      y = (y - 1) * (1 - 0.42 * plain) + 1
      let stone = fb(x * 79 - j * 0.91, z * 79 + j * 0.62)
      y += smooth(9, 20, j) * (stone - 0.46) * (2.65 + alpine * 6)
      let base = new T.Color(0.053, 0.086, 0.056).lerp(
        new T.Color(0.234, 0.176, 0.088),
        smooth(0.41, 0.72, crag),
      )
      base.lerp(new T.Color(0.77, 0.89, 1), alpine * smooth(27, 49, y + crag * 23 + stone * 6))
      p.push(x * dist, y, z * dist)
      c.push(base.r, base.g, base.b)
      u.push((a / n) * 89, j * 0.483)
      if (a && j) {
        let k = j * (n + 1) + a
        ix.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
      if (a % 3 === 1 && [4, 5, 6, 7, 8, 9, 11].includes(j) && r() > (lite ? 0.73 : 0.39)) {
        let h = r(3, 9) * (0.55 + 0.74 * ridge)
        if (alpine < 0.12 && j < (plain > 0.15 ? 7 : 11))
          tree(
            plain > 0.15 ? (r() < 0.81 ? 'acacia' : 'oak2') : r() < 0.56 ? 'pine' : 'cedar',
            x * dist,
            y - 1.04,
            z * dist,
            h * (1 - plain * 0.58),
            r(0.75, 1.22),
            new T.Color(0.66, 0.71, 0.54),
          )
      }
    }
  finish()
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: { pattern: { value: colorMap('aerial_grass_rock.jpg') }, dusk: night },
    vertexShader: `
    varying vec2 st;varying vec3 pt,basic,n;
    void main(){pt=position;basic=color;st=uv;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);}
  `,
    fragmentShader: `
    uniform sampler2D pattern;uniform float dusk;
    varying vec2 st;varying vec3 pt,basic,n;
    void main(){
     float dist=length(cameraPosition-pt);
     float light=dot(normalize(n)*sign(n.y),normalize(vec3(-.7,.62,.41)));
     vec3 detail=texture2D(pattern,st).rgb;
     vec3 soil=basic*(.46+detail*3.)*(.79+.79*light);
     soil*=.67+texture2D(pattern,st*.43).g*1.63;
     float band=smoothstep(192.,348.,length(pt.xz));
     vec3 shade=mix(vec3(.046,.091,.107),vec3(.135,.246,.336),band);
     vec3 high=mix(vec3(.521,.614,.69),vec3(.424,.52,.655),band);
     float fade=exp(-dist*.0034);
     float upper=smoothstep(1.,41.,pt.y);
     vec3 terrain=mix(shade,soil,fade*(.95-.13*band));
     terrain=mix(terrain,high,.014+.127*band+.18*(1.-fade)+.174*(1.-upper));
     terrain+=vec3(.042,.049,.058)*light*(.86+detail.x);
     terrain=mix(terrain,vec3(.46,.56,.67)+vec3(.37,.37,.31)*light,smoothstep(.31,.8,basic.g)*.53);
     terrain=mix(terrain,terrain*vec3(.7,.384,.429)+vec3(.15,.068,.041)*(1.-upper),dusk);
     gl_FragColor=vec4(terrain,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  })
  mesh(land, geometry({ p, ix, u, c }), mat, 0, 0, 0, false, false)
}
export function outline(root, i, indoor) {
  const { tree, finish } = woods(root),
    r = rng(6321 + i * 139)
  let cold = i === 8 || i === 10,
    grassland = i === 0 || i === 11
  if (i === 8) return
  const stock = cold ? ['pine', 'cedar'] : grassland ? ['acacia', 'oak2'] : ['oak', 'oak2', 'cedar']
  for (let j = 0; j < 140; j++) {
    let x = r(-38, 38),
      z = -r(indoor ? 8 : 5, 44)
    let height = r(3, 13) * (0.3 + fb(x * 0.18, z * 0.13) * 1.28)
    let flip = r() < 0.5 ? -1 : 1
    if (cold) height *= 1.18
    tree(
      stock[Math.floor(r() * stock.length)],
      x,
      -0.93,
      z,
      height,
      flip * r(0.89, 1.28),
      new T.Color(r(0.57, 1.14), r(0.64, 1), r(0.59, 1.05)),
    )
  }
  if (!indoor && i !== 8) {
    for (let j = 0; j < 42; j++) {
      let x = r(-32, 32)
      if (Math.abs(x) < 3.6) continue
      tree(
        stock[j % stock.length],
        x,
        -0.77,
        r(4.1, 7.84),
        r(2.05, 6.4),
        r(0.72, 1.47),
        new T.Color(0.82, 0.863, 0.76),
      )
    }
  }
  finish()
}
