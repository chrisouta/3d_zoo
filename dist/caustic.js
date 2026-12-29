import * as T from './three.module.min.js'
import { mesh, geometry, PI, lite, rng, time, night } from './space.js'
// Analytic sunlight on the floor, caustic drift on the animals and haze in the water.
export const caustics = `
 float ripple(vec2 p,float n){
   float a=sin(6.21*p.x+n*.91+2.*sin(p.y*3.7+n*.51));
   float b=cos(p.y*6.47+n*.81+1.67*sin(3.24*p.x+n*.43));
   float f=cos(3.8*(p.x-p.y)+n*.7+1.18*(a+b));
   float c=abs(a+b+f);
   return .45*pow(1.-clamp(.525*c,0.,1.),5.)+.55*pow(1.-clamp(.97*abs(c-.6),0.,1.),4.);
 }
 float caustic(vec2 p,float t){
   float a=ripple(p+sin(p.yx*2.3+t*.34)*.32,t);
   float b=ripple(p.yx*1.36+vec2(-t*.087,.35),t*-.93);
   return max(.02,a*b*2.39+.2*(a+b));
 }
`
export function underwater(mat, fresh = false, strength = 1, scale = 1, animal = false) {
  if (!mat || mat.userData.wet) return mat
  const before = mat.onBeforeCompile,
    priorKey = mat.customProgramCacheKey()
  mat.userData.wet = true
  mat.customProgramCacheKey = () => priorKey + 'water' + fresh + '-' + animal
  mat.onBeforeCompile = (s, r) => {
    before.call(mat, s, r)
    Object.assign(s.uniforms, {
      uClock: time,
      dimming: night,
      litAmount: { value: strength },
      poolScale: { value: scale },
      filtration: { value: fresh ? new T.Color(0.028, 0.138, 0.109) : new T.Color(0.009, 0.104, 0.208) },
    })
    s.vertexShader =
      'varying vec3 waterVertex;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   vec4 pw=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   pw=instanceMatrix*pw;
   #endif
   waterVertex=(modelMatrix*pw).xyz;
  `,
      )
    s.fragmentShader =
      'varying vec3 waterVertex;uniform float uClock,litAmount,poolScale,dimming;uniform vec3 filtration;\n' +
      caustics +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    float dist=length(cameraPosition-waterVertex);
    vec2 p=waterVertex.xz+waterVertex.y*vec2(.345,.718);
    float glow=caustic(p*poolScale,uClock*1.27);
    vec3 norm=inverseTransformDirection(normal,viewMatrix);
    float direct=clamp(.24+norm.y*.87,.06,1.);
    vec3 shaft=vec3(.37,.76,1.)*(.33+glow)*direct*litAmount;
    vec3 attenuation=${fresh ? 'vec3(.76,.94,.78)' : 'vec3(.63,.93,1.)'};
    vec3 aLight=outgoingLight*attenuation+diffuseColor.rgb*(shaft+vec3(.024,.062,.09));
    ${animal ? 'aLight+=diffuseColor.rgb*vec3(.087,.143,.163);' : ''}
    float f=1.-exp(-dist*${fresh ? '.054' : '.018'});
    vec3 body=mix(aLight,filtration,f*.91);
    ${animal ? '' : 'body*=mix(vec3(1.),vec3(.064,.136,.236),smoothstep(5.,26.,-waterVertex.y));'}
    outgoingLight=body*(1.-.29*dimming);
    #include <opaque_fragment>
  `,
      )
  }
  mat.needsUpdate = true
  return mat
}
export function waterBox(root, { w, h, d, fresh, deep, floor, back, small }) {
  let high = fresh ? 0x4a9881 : deep ? 0x039ed7 : 0x0cbccc,
    low = fresh ? 0x052b23 : deep ? 0x052a47 : 0x07324c
  // The colour field is a function of the viewing ray. It stays continuous
  // across the tank corners and when the observer dives with a specimen.
  const m = new T.ShaderMaterial({
    uniforms: {
      t: time,
      top: { value: new T.Color(high) },
      bottom: { value: new T.Color(low) },
      night,
      kind: { value: deep ? 2 : fresh ? 1 : 0 },
      height: { value: floor + h },
      depth: { value: h },
    },
    vertexShader: `varying vec3 positionW;
    void main(){vec4 pt=modelMatrix*vec4(position,1.);positionW=pt.xyz;gl_Position=projectionMatrix*viewMatrix*pt;}`,
    fragmentShader:
      caustics +
      `
   uniform float t,night,kind,height,depth; uniform vec3 top,bottom;
   varying vec3 positionW;
   float hash(float p){return fract(sin(p*753.43)*7411.73);}
   // Noise around the horizon repeats after n cells, so the bands close without a seam.
   float val(float p,float n){float i=floor(p),k=fract(p);return mix(hash(mod(i,n)),hash(mod(i+1.,n)),smoothstep(0.,1.,k));}
   void main(){
    vec3 ray=normalize(positionW-cameraPosition);
    float sky=smoothstep(-.62,.74,ray.y);
    float layer=clamp((height-cameraPosition.y)/depth,0.,1.);
    float open=step(1.5,kind);
    float turn=atan(ray.z,ray.x)/6.2831853+.5,lean=.71*ray.y;
    float r=val(turn*48.+lean+t*.021,48.)*.44+val(turn*174.+lean*3.6-t*.049,174.)*.32
      +val(turn*445.+lean*9.3+t*.167,445.)*.16+val(turn*1700.+lean*35.+t*.41,1700.)*.08;
    r=mix(r,.5,smoothstep(.72,.96,abs(ray.y)));
    float glow=smoothstep(.3,.8,r)*pow(sky,1.53);
    float horizon=smoothstep(-.52,.2,ray.y);
    vec3 beam=mix(vec3(.071,.32,.39),vec3(.09,.4,.27),float(kind==1.));
    vec3 col=mix(bottom,top,pow(sky,1.37)*(.88-.128*open)+.063*horizon)+beam*glow*(.46-.1*layer);
    float ceiling=smoothstep(.24,.74,ray.y);
    if(ceiling>0.){
     vec2 q=(cameraPosition.xz+ray.xz*((height-cameraPosition.y)/max(.05,ray.y)))*mix(.52,.14,open);
     float a=caustic(q*.78,t*.86);
     float b=caustic(q*2.94,t*1.45);
     vec3 surface=top*(a*.28+b*.12+.28+ray.y*.56)+vec3(.73,.97,.98)*pow(a,1.56)*.44;
     col=mix(col,surface,ceiling);
    }
    col*=.91+.135*r;
    gl_FragColor=vec4(col*(1.-night*.38),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  })
  const y = floor + h / 2
  mesh(root, new T.PlaneGeometry(w + 0.024, h + 0.14), m, 0, y, -d, false, false)
  for (let side of [-1, 1]) {
    let wall = mesh(
      root,
      new T.PlaneGeometry(d + 0.13, h + 0.14),
      m,
      w * 0.5 * side,
      y,
      -d * 0.5,
      false,
      false,
    )
    wall.rotation.y = (-side * PI) / 2
  }
  // Looking straight down into the open sea should never reveal an edge of the set.
  // On the walk only the physical window shows this background. In observation
  // mode an enclosing sphere also fills the view behind the observer.
  if (deep)
    mesh(root, new T.PlaneGeometry(w + 0.12, d + 0.12), m, 0, floor, -d * 0.5, false, false).rotation.x =
      -PI / 2
  const globe = m.clone()
  globe.uniforms = m.uniforms
  globe.side = T.BackSide
  globe.vertexShader = `varying vec3 positionW;
  void main(){ positionW=cameraPosition+position;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
  }`
  const front = mesh(root, new T.SphereGeometry(9, 36, 22), globe, 0, y, 0, false, false)
  front.userData.front = true
  front.frustumCulled = false
  mesh(root, new T.PlaneGeometry(w + 0.12, d + 0.12), m, 0, h + floor, -d * 0.5, false, false).rotation.x =
    PI / 2
  // Rays are drawn along the height of the water, with no geometry in the walkway.
  const r = rng(Math.floor(w * 921)),
    p = [],
    ix = [],
    u = []
  for (let j = 0; j < (small ? 4 : 39); j++) {
    let x = r(-0.485, 0.48) * w,
      offset = -r(0.12, 0.92) * d,
      width = r(0.017, 0.068) * Math.min(w, h * 2.2)
    let start = p.length / 3
    p.push(
      x - width,
      floor + 1e-4,
      offset,
      x + width,
      floor,
      offset,
      x + h * 0.204 + 0.47 * width,
      floor + h,
      offset,
      x + h * 0.204 - 0.47 * width,
      floor + h,
      offset,
    )
    u.push(0, 0, 1, 0, 1, 1, 0, 1)
    ix.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  const lightShaft = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: time, night, amount: { value: small ? 0.048 : fresh ? 0.04 : deep ? 0.038 : 0.053 } },
    vertexShader: `varying vec2 tc;varying vec3 p;void main(){
   tc=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
    fragmentShader: `varying vec2 tc;varying vec3 p;uniform float t,amount,night;
    void main(){
     float a=pow(max(0.,sin(tc.x*3.14159)),2.)*pow(max(0.,tc.y),1.22)*(.67+.33*cos(p.z*1.51+t*.55));
     a*=1.+.14*sin(tc.x*31.+t*.6);
     gl_FragColor=vec4(.33,.84,.93,a*amount*(1.-night*.56));
     #include <colorspace_fragment>
    }`,
  })
  const shafts = mesh(root, geometry({ p, ix, u }), lightShaft, 0, 0, 0, false, false)
  shafts.renderOrder = 2
  suspended(root, w, h, d, floor, r, small ? 130 : deep ? 5600 : 2100, small)
  return m
}
function suspended(root, w, h, d, floor, r, N, tiny) {
  const p = [],
    s = []
  for (let j = 0; j < (lite ? N * 0.41 : N); j++) {
    p.push(r(-0.49, 0.49) * w, r(0, h), -r(0.028, 0.96) * d)
    s.push(r(0.32, 1.36))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('seed', new T.Float32BufferAttribute(s, 1))
  const m = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { t: time, height: { value: h }, speed: { value: tiny ? 0.036 : 0.11 } },
    vertexShader: `uniform float height,t,speed; attribute float seed; varying float bright;
   void main(){
    vec3 p=position;
    p.y=mod(p.y+t*speed*(.26+seed*.54),height);
    p.x+=speed*sin(seed*10.+t*.7);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(seed*11./-mv.z,1.,3.);
    bright=smoothstep(.03,.11,p.y/height)*(.22+seed*.54);
   }`,
    fragmentShader: `varying float bright;void main(){
    float l=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.44,.83,.9,(1.-smoothstep(.06,.49,l))*bright*.39);
    #include <colorspace_fragment>
   }`,
  })
  const specks = new T.Points(g, m)
  specks.position.y = floor
  root.add(specks)
  specks.renderOrder = 3
}
