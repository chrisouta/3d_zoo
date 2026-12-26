import * as T from './three.module.min.js'
import { TAU, v, mesh, group, geometry, lite, rng, PI } from './space.js'
// Aurelia. The bell, radial canals and oral arms contract together around the apex.
function tissue(seed, surface, clock) {
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { clock, phase: { value: seed * PI * 2 }, bell: { value: surface ? 1 : 0 } },
    vertexShader: `
   uniform float phase,clock;
   varying vec3 normalEye,eye,p;
   varying vec2 uv1a;
   void main(){
    p=position;uv1a=uv;
    float r=length(p.xz);
    float hem=smoothstep(.176,.496,r);
    float trail=smoothstep(.07,.54,-p.y);
    // The bell closes a little ahead of its flexible rim. Recovery is slower.
    float t=clock-.49*hem-.89*trail;
    float pulse=.5+.5*sin(t+.396*sin(t)+.14*sin(phase+2.*t));
    vec3 q=p;
    q.xz*=1.-(.046+.252*hem)*pulse;
    q.y+=pulse*(.05-.274*r)+.009*hem*sin(19.*r+t);
    q.x+=trail*.088*sin(.75*t+p.y*4.52+phase);
    q.z+=trail*.071*cos(.78*t+p.y*3.93-phase);
    q.y-=trail*.043*sin(t-.76);
    vec3 wetNormal=vec3(normal.xz*(1.+.27*hem*pulse),normal.y).xzy;
    normalEye=normalize(normalMatrix*wetNormal);
    vec4 point=modelViewMatrix*vec4(q,1.);
    eye=-point.xyz;
    gl_Position=projectionMatrix*point;
   }`,
    fragmentShader: `
   uniform float bell;
   varying vec3 normalEye,eye,p;
   varying vec2 uv1a;
   void main(){
    float r=length(p.xz);
    float rim=pow(max(0.,1.-abs(dot(normalize(normalEye),normalize(eye)))),2.);
    float ar=atan(p.z,p.x);
    float x=ar*8.+.065*sin(54.*r);
    float vein=pow(abs(sin(x+.17*sin(ar*9.))),66.)+.76*pow(abs(sin(x*3.-3.*r)),111.)*smoothstep(.2,.47,r);
    float scallop=.5+.5*cos(ar*16.);
    float light=.036+.254*rim+.103*vein+(.103+.084*scallop)*smoothstep(.46,.504,r);
    float tissue=.083+.107*rim;
    if(p.y>.002)tissue*=1.51;
    vec3 pale=mix(vec3(.83,.58,.926),vec3(.593,.793,.986),bell);
    gl_FragColor=vec4(pale,mix(tissue,light,bell));
    #include <colorspace_fragment>
   }`,
  })
  m.forceSinglePass = true
  return m
}
let bellGeo, armGeo
function bell() {
  const p = [],
    ix = [],
    u = [],
    N = lite ? 48 : 96,
    M = 25
  for (let j = 0; j <= M; j++) {
    let t = j / M,
      rad = 0.5 * Math.sin(t * 1.707)
    for (let k = 0; k < N; k++) {
      let a = (k / N) * TAU,
        d =
          rad * (1 + t * t * (0.011 * Math.cos(a * 16) + 0.008 * Math.sin(a * 48) - 0.009 * Math.cos(a * 8)))
      p.push(
        Math.cos(a) * d,
        0.223 * Math.cos(t * 1.82) + t * t * (0.009 * Math.sin(16 * a) + 0.0058 * Math.cos(8 * a)),
        Math.sin(a) * d,
      )
      u.push(t, k / N)
      let i = j * N + k,
        b = j * N + ((k + 1) % N)
      if (j) ix.push(i - N, b - N, i, i, b - N, b)
    }
  }
  return geometry({ p, ix, u })
}
function arms() {
  let parts = []
  // Branching radial canals follow the inner surface of the bell. They
  // connect to a continuous ring just inside the rim and share its pulse.
  function canal(angle, start, end, fork, radius) {
    const pts = []
    for (let i = 0; i < 8; i++) {
      const u = i / 7,
        t = start + (end - start) * u
      const a = angle + fork * (u * u * (3 - 2 * u))
      const r = 0.488 * Math.sin(t * 1.707)
      pts.push(v(r * Math.cos(a), 0.218 * Math.cos(t * 1.82) - 0.009, r * Math.sin(a)))
    }
    parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 8, radius, 4, false))
  }
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16
    if (i % 2) canal(a, 0.136, 0.94, 0, 0.00161)
    else {
      canal(a, 0.136, 0.46, 0, 0.00229)
      for (const sign of [-1, 1]) canal(a, 0.46, 0.94, sign * 0.134, 0.00157)
    }
  }
  const edge = []
  for (let i = 0; i < 96; i++) {
    const a = (TAU * i) / 96
    edge.push(v(0.488 * Math.cos(a), -0.04 + 0.005 * Math.cos(a * 8), 0.488 * Math.sin(a)))
  }
  parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(edge, true), 96, 0.0026, 4, true))
  for (let a = 0; a < 4; a++) {
    let t = (a * PI) / 2
    // The four curved gonads below the umbrella
    let ring = []
    for (let j = 0; j < 24; j++) {
      let q = (j / 23) * PI * 1.705 - PI * 0.853
      let x = 0.122 + 0.066 * Math.cos(q),
        z = 0.074 * Math.sin(q)
      ring.push(
        v(x * Math.cos(t) + z * Math.sin(t), 0.144 - 0.038 * Math.cos(q), x * Math.sin(t) - z * Math.cos(t)),
      )
    }
    parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(ring), 20, 0.0158, 7, false))
    const p = [],
      ix = [],
      u = []
    for (let j = 0; j <= 34; j++) {
      let s = j / 34,
        d = 0.071 + 0.06 * Math.sin(s * 5 + a) + 0.138 * s,
        y = 0.14 - 0.71 * s
      for (let k = 0; k < 4; k++) {
        let a0 = t + 0.36 * Math.sin(s * 11 + a),
          L = k / 3 - 0.5
        let w = 0.08 * L * (1.15 - s * 0.731)
        let r = d + 0.03 * Math.sin(33 * s + 0.82 * k)
        p.push(
          Math.cos(a0) * r - Math.sin(a0) * w,
          y + 0.022 * Math.cos(s * 61 + 2 * k),
          Math.sin(a0) * r + Math.cos(a0) * w,
        )
        u.push(s, L + 0.5)
        let i = j * 4 + k
        if (k && j) ix.push(i - 5, i - 1, i, i - 5, i, i - 4)
      }
    }
    parts.push(geometry({ p, ix, u }))
  }
  const R = rng(731)
  for (let j = 0; j < (lite ? 28 : 71); j++) {
    let t = j * 2.39996,
      h = R(0.043, 0.28),
      line = []
    for (let k = 0; k < 7; k++) {
      let x = 0.485 - 0.08 * k * h + 0.006 * Math.cos(t + k)
      line.push(v(Math.cos(t) * x, -0.032 - (k * h) / 6, Math.sin(t) * x))
    }
    parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(line), 6, 0.00194, 3, false))
  }
  const p = [],
    ix = [],
    u = []
  for (let g of parts) {
    let offset = p.length / 3
    for (let q of g.index.array) ix.push(q + offset)
    p.push(...g.attributes.position.array)
    u.push(...g.attributes.uv.array)
    g.dispose()
  }
  return geometry({ p, ix, u })
}
export function medusa(home, size, seed) {
  const root = group(home, 0, size * 0.54, 0)
  const clock = { value: seed * TAU }
  root.scale.setScalar(size)
  const a = mesh(root, (bellGeo ??= bell()), tissue(seed, true, clock), 0, 0, 0, false, false)
  const b = mesh(root, (armGeo ??= arms()), tissue(seed, false, clock), 0, 0, 0, false, false)
  a.renderOrder = b.renderOrder = 5
  return {
    w: size,
    h: size * 0.77,
    d: size,
    play(dt, t, state) {
      clock.value = state?.beat ?? t * 2.83 + seed * TAU
      root.rotation.y = 0.34 * Math.sin(0.28 * t + seed * TAU) + seed * TAU
    },
  }
}
