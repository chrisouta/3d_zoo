// The eye, reflections and the inspection lens share a camera and a single depth buffer.
import { threshold, screenAt, gapWidth } from './sea-door.js'
import * as T from './three.module.min.js'
import { v, lite, time } from './space.js'
export const mirrorMap = { value: null },
  mirrorMatrix = { value: new T.Matrix4() },
  mirrorStrength = { value: 0 },
  mirrorHeight = { value: -0.61 }
// Close-ups cut away planting and herd mates between the lens and the animal. The near
// plane cannot do this: it would also slice through the bank and the water.
const foreground = new T.Plane(v(0, 0, -1), 1e6)
export function trimForeground(node) {
  if (node.userData.water || node.geometry?.userData.grid) return
  if (node.material) for (const m of [node.material].flat()) m.clippingPlanes = [foreground]
  for (const n of node.children) trimForeground(n)
}
export function setForeground(camera, distance = 0) {
  if (distance > 0) {
    const n = camera.getWorldDirection(v())
    foreground.setFromNormalAndCoplanarPoint(n, camera.position.clone().addScaledVector(n, distance))
  } else foreground.set(foreground.normal, 1e6)
}
function planar(renderer, scene) {
  const image = new T.WebGLRenderTarget(600, 360, { type: T.HalfFloatType })
  const camera = new T.PerspectiveCamera(),
    vp = new T.Matrix4()
  let last = 0,
    origin = v(),
    look = v()
  const plane = new T.Plane(),
    c = new T.Vector4(),
    q = new T.Vector4()
  function render(eye, h) {
    let forward = eye.getWorldDirection(v()),
      p = eye.position
    if (p.y < h + 0.04 || forward.y > 0.44) {
      mirrorStrength.value = 0
      return
    }
    if (
      time.value >= last &&
      origin.distanceToSquared(p) < 0.001 &&
      look.dot(forward) > 0.99996 &&
      time.value - last < 0.38 &&
      h === mirrorHeight.value
    ) {
      mirrorStrength.value = 1
      return
    }
    if (
      time.value >= last &&
      time.value - last < 0.075 &&
      origin.distanceToSquared(p) < 2 &&
      look.dot(forward) > 0.98 &&
      h === mirrorHeight.value
    )
      return
    last = time.value
    look.copy(forward)
    origin.copy(p)
    camera.position.copy(p)
    camera.position.y = 2 * h - p.y
    camera.up.set(0, -1, 0)
    forward.y *= -1
    camera.lookAt(forward.add(camera.position))
    camera.updateMatrixWorld()
    camera.near = eye.near
    camera.far = eye.far
    camera.projectionMatrix.copy(eye.projectionMatrix)
    const m = camera.projectionMatrix.elements
    // The mirrored view runs right to left. Flip the lens shift that makes room
    // for the field card, or the reflection stops short of the frame.
    m[8] *= -1
    // Leave a margin, so ripples at the edge of the picture still find a reflection.
    for (const k of [0, 5, 8, 9]) m[k] *= 0.88
    // Oblique clip at the waterline keeps the underside of the lake out of the mirror.
    plane.set(v(0, 1, 0), -h).applyMatrix4(camera.matrixWorldInverse)
    c.set(...plane.normal.toArray(), plane.constant)
    q.set((Math.sign(c.x) + m[8]) / m[0], (Math.sign(c.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14])
    c.multiplyScalar(2 / c.dot(q))
    m[2] = c.x
    m[6] = c.y
    m[10] = c.z + 1
    m[14] = c.w
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const hidden = []
    scene.traverseVisible((n) => {
      if (
        n.userData.water ||
        n.userData.skipMirror ||
        n.name === 'Grasses' ||
        n.name === 'grass' ||
        n.name === 'rocks'
      ) {
        n.visible = false
        hidden.push(n)
      }
    })
    const old = renderer.shadowMap.autoUpdate,
      dirty = renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate = false
    mirrorMap.value = null
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(image)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate = old
    renderer.shadowMap.needsUpdate = dirty
    for (const n of hidden) n.visible = true
    mirrorMap.value = image.texture
    mirrorMatrix.value.copy(vp)
    mirrorHeight.value = h
    mirrorStrength.value = 1
  }
  return render
}
export function optics(stage) {
  const { scene, camera, renderer } = stage
  const supported = renderer.extensions.has('EXT_color_buffer_float')
  const mode = supported && !lite
  const mirror = mode ? planar(renderer, scene) : null
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: Math.min(renderer.capabilities.maxSamples, 4),
    depthBuffer: true,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const view = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    photo: { value: target.texture },
    depth: { value: target.depthTexture },
    clipPlanes: { value: new T.Vector2() },
    texel: { value: new T.Vector2() },
    scale: { value: new T.Vector2() },
    focus: { value: 0 },
    aperture: { value: 0 },
    amount: { value: 0.9 },
    haze: { value: 0 },
    range: { value: 1 },
  }
  const shader = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
   varying vec2 uv0;
   uniform sampler2D photo,depth;
   uniform vec2 clipPlanes,texel,scale;
   uniform float focus,aperture,amount,haze,range;
   float zAt(vec2 uv){
     float d=texture2D(depth,uv).x;
     return clipPlanes.x*clipPlanes.y/(clipPlanes.y+d*(clipPlanes.x-clipPlanes.y));
   }
   vec3 atPoint(vec2 uv){return vec3((uv*2.-1.)*scale,1.)*zAt(uv);}
   float hash(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
   const mat2 rot=mat2(-.737368878,-.675490294,.675490294,-.737368878);
   float contact(vec3 p,float seed){
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 norm=-normalize(cross(dx,dy));
    float spread=clamp(range*.79,.00028,1.05);
    float rPx=clamp(spread/(p.z*2.*scale.y),texel.y*2.,.122);
    vec2 dir=vec2(cos(seed*6.2832),sin(seed*6.2832));
    float sum=0.;
    for(int i=0;i<16;i++){
      float f=(float(i)+seed+.25)/16.25;
      float rad=rPx*(.025+.975*f*f);
      vec3 a=atPoint(uv0+dir*vec2(scale.y/scale.x,1.)*rad)-p;
      float dist=max(.0000001,length(a));
      float factor=max(0.,dot(norm,a)/dist-.116);
      sum+=factor*(1.-smoothstep(.1,1.,dist/spread));
      dir=rot*dir;
    }
    return 1.-clamp(sum*.13*amount,0.,.51);
   }
   float blurAt(float z){
     // Keep the full animal sharp. A projecting muzzle and a near wing
     // should be as legible as the ribs under the tracking point.
     return aperture*smoothstep(.22,.91,1.-focus/max(.000001,z));
   }
   void main(){
    vec2 uv=uv0;
    vec3 p=atPoint(uv);
    float seed=hash(gl_FragCoord.xy);
    vec3 col=texture2D(photo,uv).rgb;
    float ao=contact(p,seed);
    col*=mix(ao,1.,smoothstep(32.,80.,p.z));
    float defocus=blurAt(p.z);
    if(defocus>.55){
     vec2 dir=vec2(cos(seed*6.2832),sin(seed*6.2832));
     float cnt=1.;
     for(int i=1;i<=15;i++){
      float radius=sqrt(float(i)/15.)*defocus;
      vec2 px=uv0+texel*dir*radius;
      float z=zAt(px);
      float w=z>p.z?1.:smoothstep(.1,1.,blurAt(z)/radius);
      col+=texture2D(photo,px).rgb*w;
      cnt+=w;dir=rot*dir;
     }
     col/=cnt;
    }
    float lum=dot(col,vec3(.2126,.7152,.0722));
    col=mix(vec3(lum),col,.90+.11*haze);
    col*=mix(vec3(.94,1.,1.055),vec3(1.055,1.013,.954),smoothstep(.025,.66,lum));
    col=mix(col,vec3(.7,.78,.83),smoothstep(16.,160.,p.z)*.095*(1.-haze));
    vec2 frame=uv-.5;
    col*=1.04-.33*dot(frame,frame);
    gl_FragColor=vec4(max(vec3(0.),col),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=vec3((seed-.5)*.009);
   }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), shader)
  const size = new T.Vector2()
  // The open-sea exhibits extend below ground. Paint the two views through
  // their doors first, then restart depth at the interior shell. This avoids a
  // hard switch to a skybox on the last few metres of the approach.
  // The deep tanks extend higher and wider than the building. A depth-only
  // screen closes the whole cross section, including the sky beyond the roof.
  // Foreground signs and visitors remain in front. Reopen just the door gap.
  const facade = new T.Mesh(
    new T.PlaneGeometry(200, 200),
    new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false }),
  )
  const aperture = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      depthFunc: T.AlwaysDepth,
      colorWrite: false,
      depthWrite: true,
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'void main(){gl_FragDepth=1.;gl_FragColor=vec4(0.);}',
    }),
  )
  function scenePass(door) {
    if (!door || !door.outside.visible) {
      renderer.render(scene, camera)
      return
    }
    const { outside, room } = door
    const background = scene.background
    const shadow = renderer.shadowMap.needsUpdate
    room.visible = false
    renderer.shadowMap.needsUpdate = false
    renderer.render(scene, camera)
    if (Math.abs(door.approach) > threshold) {
      facade.position.copy(room.localToWorld(v(screenAt(door.approach), 1.709, 0)))
      facade.quaternion.copy(room.quaternion)
      facade.rotateY(Math.PI * 0.5)
      renderer.autoClear = false
      renderer.render(facade, camera)
      const width = gapWidth(door.approach)
      if (width > 0) {
        aperture.scale.set(width, 3.407, 1)
        aperture.position.copy(facade.position)
        aperture.quaternion.copy(facade.quaternion)
        renderer.render(aperture, camera)
      }
    } else renderer.clearDepth()
    scene.background = null
    room.visible = true
    outside.visible = false
    renderer.autoClear = false
    renderer.shadowMap.needsUpdate = shadow
    renderer.render(scene, camera)
    scene.background = background
    renderer.autoClear = true
    outside.visible = true
  }
  function draw({ water, focus = 0, aperture = 0, sea = false, post = true, door } = {}) {
    if (water != null && mirror && post) mirror(camera, water)
    else mirrorStrength.value = 0
    if (!mode || !post) {
      scenePass(door)
      stage.stats = { ...renderer.info.render }
      return
    }
    renderer.getDrawingBufferSize(size)
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y)
    uniforms.texel.value.set(1 / size.x, 1 / size.y)
    uniforms.clipPlanes.value.set(camera.near, camera.far)
    uniforms.scale.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
    uniforms.focus.value = focus
    uniforms.aperture.value = aperture
    uniforms.haze.value = sea ? 1 : 0
    uniforms.range.value = focus > 0 ? Math.min(1, focus * 0.23) : 1
    renderer.setRenderTarget(target)
    scenePass(door)
    stage.stats = { ...renderer.info.render }
    renderer.setRenderTarget(null)
    renderer.render(plane, view)
  }
  return draw
}
