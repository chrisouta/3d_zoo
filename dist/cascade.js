import * as T from './three.module.min.js'
import { geometry, rng, mesh, v, lite, TAU, time, night, group, shade, PI, shadowMap } from './space.js'
import { Nursery } from './garden.js'

// Thin threads of water accelerate over a mossy lip. The impact zone and
// suspended mist have their own depth so they can pass behind leaves and rocks.
export function waterfall(root) {
  const r = rng(592136),
    bank = group(root, -20.79, -0.61, -14.65)
  const nursery = new Nursery(bank)
  const bed = [
    [0, 1.37, -2.49, 5.4, 4.18, 3.51],
    [2.32, 1, -1.31, 3.33, 3.51, 3.78],
    [-2.1, 1.07, -1.7, 2.96, 3.94, 3.27],
    [0.11, 2.26, -1.44, 3.79, 1.34, 2.09],
  ]
  for (let j = 0; j < 29; j++) {
    const s = j % 2 ? -1 : 1
    const w = r(0.73, 2.58)
    bed.push([s * r(1.33, 3.95), r(-0.25, 2.28), -r(0.68, 3.3), w, w * 0.77, w * 1.36])
  }
  for (let [x, y, z, w, h, d] of bed) {
    nursery.rock(
      w > 2.8 ? 'flint' : 'moss',
      x,
      y,
      z,
      w,
      h,
      d,
      r(-0.29, 0.33),
      0x928f79,
      r(-0.19, 0.29),
      r(-0.11, 0.08),
      Math.floor(r(0, 3)),
      true,
    )
  }
  for (let i = 0; i < 30; i++) {
    const s = i % 2 ? 1 : -1
    let x = s * r(0.99, 3.61),
      y = r(0.38, 2.88)
    nursery.plant(i % 3 ? 'fern' : 'pachira', x, y, -r(0.61, 1.79), r(0.56, 1.32), r(0, TAU), 0xafb679)
  }
  nursery.plant('shrub', -0.27, 2.15, -2.9, 1.4, 1.25, 0x8bb982)
  const p = [],
    u = [],
    ix = [],
    n = lite ? 12 : 27
  for (let j = 0; j < n; j++) {
    const x = r(-0.844, 1.02),
      drop = r(2.694, 2.94)
    const w = r(0.053, 0.296),
      phase = r(0, 15),
      drift = r(0.836, 1.64)
    const left = r(-0.212, 0.112)
    for (let k = 0; k <= 18; k++) {
      const t = k / 18,
        id = p.length / 3
      for (let side of [-1, 1]) {
        let q = t * t
        p.push(
          x + q * left + side * w * (0.5 + 0.55 * q) + 0.043 * q * r(-1, 1),
          drop * (1 - q),
          drift * t - 0.87 + q * 0.36,
        )
        u.push(phase + side * 0.497, 2.05 * t)
      }
      if (k) ix.push(id - 2, id - 1, id, id - 1, id + 1, id)
    }
  }
  const m = new T.ShaderMaterial({
    uniforms: { t: time, night },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 tc;
  void main(){tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 tc;uniform float t,night;
   float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1043,.139,.179));a+=dot(a,a.zxy+23.57);return fract((a.x+a.z)*a.y);}
   float drops(vec2 p){
    vec2 f=fract(p),q=floor(p);f*=f*(3.-2.*f);
    return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
   }
   void main(){
    vec2 q=tc-vec2(.0,2.634*t);
    float streak=drops(q*vec2(11.,4.1))*.62+drops(q*vec2(44.,7.81))*.38;
    float foam=smoothstep(.06,.88,streak)*(.645+.355*smoothstep(.2,1.8,tc.y));
    vec3 col=mix(vec3(.148,.251,.248),vec3(.72,.92,.94),foam);
    float edge=smoothstep(.02,.21,tc.y);
    gl_FragColor=vec4(col*(1.-.46*night),foam*.423*edge);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  })
  let drop = mesh(bank, geometry({ p, u, ix }), m, 0, 0, 0, false, false)
  drop.renderOrder = 4
  const data = [],
    idx = []
  for (let j = 0; j < (lite ? 230 : 768); j++) {
    data.push(r(-1.11, 1.11), r(0.2, 0.8), r(0.018, 0.941))
    idx.push(r())
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  g.setAttribute('seed', new T.Float32BufferAttribute(idx, 1))
  const dust = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: time, night },
    vertexShader: `uniform float t;attribute float seed;varying float a;
   void main(){
    float u=fract(t*(.68+seed*.55)+seed*74.);
    vec3 point=position;
    point.x+=sin(seed*152.)*u*.67;point.z+=cos(seed*147.)*u*.57;
    point.y=4.*position.y*u*(1.-u);
    vec4 v=modelViewMatrix*vec4(point,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp((seed>.82?240.:22.)/max(.01,-v.z),.76,54.);
    a=sin(u*3.14159)*(seed>.82?.114:.57);
   }`,
    fragmentShader: `varying float a;uniform float night;
    void main(){
      float alpha=(1.-smoothstep(.06,.45,length(gl_PointCoord-.5)))*a;
      gl_FragColor=vec4(vec3(.852,.97,1.)*(1.-.53*night),alpha);
      #include <colorspace_fragment>
    }`,
  })
  const puff = new T.Points(g, dust)
  puff.renderOrder = 5
  bank.add(puff)
  return nursery.finish()
}
