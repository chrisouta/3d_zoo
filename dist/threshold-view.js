import * as T from './three.module.min.js'
import { lite, v } from './space.js'

// One common aperture in both coordinate systems. Project the adjoining
// space from the same eye, with the same lens, down to fractions of a pixel.
export const top = 13.7,
  level = 0.58
export function opening(parent, inside = false) {
  const outline = new T.Shape(),
    r = 1.055
  outline.moveTo(-r, -0.006)
  outline.lineTo(r, -0.006)
  for (let i = 0; i <= 80; i++) {
    const a = (Math.PI * i) / 80
    outline.lineTo(r * Math.cos(a), 1.47 + r * Math.sin(a))
  }
  outline.closePath()
  const material = new T.ShaderMaterial({
    uniforms: { image: { value: null }, ready: { value: false } },
    vertexShader: `varying vec4 screen;
  void main(){screen=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=screen;}`,
    fragmentShader: `varying vec4 screen;
    uniform sampler2D image; uniform bool ready;
    void main(){
      vec2 uv=screen.xy/screen.w*.5+.5;
      gl_FragColor=ready?vec4(texture2D(image,uv).rgb,1.):vec4(.023,.011,.006,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const pane = new T.Mesh(new T.ShapeGeometry(outline), material)
  if (inside) {
    pane.position.set(0, level, top + 0.018)
    pane.rotation.y = Math.PI
  } else pane.position.z = -0.018
  pane.name = inside ? 'View to the boardwalk' : 'View down the gallery'
  parent.add(pane)
  return pane
}

// Clip the outside view exactly at the arch. The hillside and the enclosure
// between an underground eye and the threshold never enter the return view.
function nearPlane(camera, gate) {
  const plane = new T.Plane(v(0, 0, 1), 0.003)
    .applyMatrix4(gate.matrixWorld)
    .applyMatrix4(camera.matrixWorldInverse)
  if (plane.constant >= -0.007) return
  const c = new T.Vector4(...plane.normal.toArray(), plane.constant)
  const q = new T.Vector4(Math.sign(c.x), Math.sign(c.y), 1, 1).applyMatrix4(camera.projectionMatrixInverse)
  const den = c.dot(q)
  if (den <= 0.001) return
  c.multiplyScalar(2 / den)
  const m = camera.projectionMatrix.elements
  m[2] = c.x
  m[6] = c.y
  m[10] = c.z + 1
  m[14] = c.w
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

export function throughArch(renderer, gate, doorway, inside) {
  const outer = doorway,
    inner = opening(inside, true)
  const offset = v(0, level, top)
  const sceneCamera = new T.PerspectiveCamera(),
    rot = new T.Quaternion(),
    temp = v()
  const projection = new T.Matrix4(),
    frustum = new T.Frustum(),
    extent = new T.Box3()
  const buffer = new T.Vector2()
  // Separate buffers prevent a feedback loop when looking back at the exit.
  const targets = new Map()
  function view(source, outside, paint) {
    const pane = outside ? outer : inner
    source.updateMatrixWorld()
    pane.updateWorldMatrix(true, false)
    const local = pane.worldToLocal(temp.copy(source.position))
    if (local.z < 0) return false
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(source.projectionMatrix, source.matrixWorldInverse),
    )
    if (!pane.geometry.boundingBox) pane.geometry.computeBoundingBox()
    extent.copy(pane.geometry.boundingBox).applyMatrix4(pane.matrixWorld)
    if (!frustum.intersectsBox(extent)) return false
    renderer.getDrawingBufferSize(buffer)
    const close = source.position.distanceTo(temp.set(0, 1.32, 0).applyMatrix4(pane.matrixWorld)) < 3.6
    const scale = close ? 1 : lite ? 0.44 : 0.64
    let target = targets.get(pane)
    if (!target) {
      target = new T.WebGLRenderTarget(1, 1, {
        type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
      })
      targets.set(pane, target)
      pane.material.uniforms.image.value = target.texture
    }
    target.setSize(Math.ceil(buffer.x * scale), Math.ceil(buffer.y * scale))
    const cam = sceneCamera
    cam.copy(source, false)
    cam.near = 0.006
    cam.far = outside ? 49 : 492
    cam.updateProjectionMatrix()
    gate.getWorldQuaternion(rot)
    if (outside) {
      gate.worldToLocal(cam.position).add(offset)
      cam.quaternion.premultiply(rot.invert())
    } else {
      gate.localToWorld(cam.position.sub(offset))
      cam.quaternion.premultiply(rot)
    }
    cam.updateMatrixWorld(true)
    if (!outside) nearPlane(cam, gate)
    const previous = renderer.getRenderTarget()
    const reverse = outside ? inner : outer
    reverse.visible = false
    const shadow = renderer.shadowMap.needsUpdate
    try {
      renderer.setRenderTarget(target)
      paint(cam)
      pane.material.uniforms.ready.value = true
    } finally {
      renderer.setRenderTarget(previous)
      renderer.shadowMap.needsUpdate = shadow
      reverse.visible = true
    }
    return true
  }
  function dispose() {
    outer.material.uniforms.ready.value = false
    outer.material.uniforms.image.value = null
    for (const target of targets.values()) target.dispose()
  }
  return { view, dispose }
}
