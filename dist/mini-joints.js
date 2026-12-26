// A small, bind-space skeleton for scans without bones. Measurements for each
// sculpt are fractions of its own extents (floor Y=0, head towards positive Z).
// Rotations are performed in metres so a long tail or thin wing keeps its shape.
import * as T from './three.module.min.js'

export const { sin, abs } = Math
const { min, max } = Math
export function ramp(a, b, x) {
  const u = min(1, max(0, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export function event(t, start, inTime, hold, outTime) {
  return ramp(0, inTime, t - start) * ramp(inTime + hold + outTime, inTime + hold, t - start)
}
export function timing(t, period) {
  // A continuous slight change of pace, including across loop boundaries.
  return (t + 0.22 * sin(0.68 * t) + 0.17 * sin(0.97 * t)) % period
}
export function skeleton(body, w, h, d, profile) {
  const span = new T.Vector3(w, h, d)
  const joints = [],
    palette = [],
    angle = new T.Euler(0, 0, 0, 'YXZ'),
    offset = new T.Vector3()
  function joint(at, mask, parent) {
    const mat = new T.Matrix4(),
      anchor = new T.Vector3(...at).multiply(span)
    function bend(pitch = 0, yaw = 0, roll = 0, dx = 0, dy = 0, dz = 0) {
      mat.makeRotationFromEuler(angle.set(pitch, yaw, roll))
      offset.copy(anchor).applyMatrix4(mat)
      mat.setPosition(
        anchor.x - offset.x + w * dx,
        anchor.y - offset.y + h * dy,
        anchor.z - offset.z + d * dz,
      )
      if (parent) mat.premultiply(parent.matrix)
    }
    bend.matrix = mat
    joints.push(mask)
    palette.push(mat)
    return bend
  }
  const pose = profile(joint, span, body)
  // The common palette size shares one shader across most of the gallery.
  const neutral = new T.Matrix4()
  while (palette.length < 8) palette.push(neutral)
  pose(0)
  return { joints, span, palette, pose }
}

// Bind once when the specimen is loaded. Priority runs from child to parent.
// Three joint influences plus the static remainder let the throat overlap
// the neck and spine without losing the underlying support. Each vertex
// adds nine bytes, including normalized 16-bit weights for thin membranes.
function skin(mesh, bind, { span, joints }) {
  const geo = mesh.geometry
  const p = geo.getAttribute('position'),
    q = new T.Vector3()
  const parts = new Uint8Array(3 * p.count),
    weights = new Uint16Array(3 * p.count)
  let active = false
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i).applyMatrix4(bind).divide(span)
    let k = 0,
      free = 1
    for (let j = joints.length - 1; j >= 0; j--) {
      const weight = joints[j](q.x, q.y, q.z, mesh.material.name, mesh.name, i)
      if (weight <= 0.00001) continue
      active = true
      parts[3 * i + k] = j
      weights[3 * i + k] = Math.round(65535 * free * weight)
      free *= 1 - weight
      if (++k === 3 || free < 0.00001) break
    }
  }
  if (!active) return false
  // Several glTF nodes can share a mesh primitive. Reuse identical weights
  // on subsequent loads, but give an instanced left/right pair its own mask.
  mesh.frustumCulled = false
  const current = geo.getAttribute('miniParts')
  if (current) {
    if (
      current.array.every((n, i) => n === parts[i]) &&
      geo.getAttribute('miniWeights').array.every((n, i) => n === weights[i])
    )
      return true
    mesh.geometry = geo.clone()
    mesh.geometry.userData.shared = false
  }
  mesh.geometry.setAttribute('miniParts', new T.BufferAttribute(parts, 3))
  mesh.geometry.setAttribute('miniWeights', new T.BufferAttribute(weights, 3, true))
  return true
}

export function bindScan(mesh, body, rig, id) {
  const mat = mesh.material
  const bind = body.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  if (!skin(mesh, bind, rig)) return
  const uniforms = {
    miniBind: { value: bind },
    miniInverse: { value: bind.clone().invert() },
    miniSpan: { value: rig.span },
    miniPalette: { value: rig.palette },
  }
  const define = `
    attribute vec3 miniParts,miniWeights;
    uniform mat4 miniBind,miniInverse;
    uniform mat4 miniPalette[${rig.palette.length}];
    uniform vec3 miniSpan;
    mat4 miniPose(){
      return mat4(1.-dot(miniWeights,vec3(1.)))
             +miniPalette[int(miniParts.x)]*miniWeights.x
             +miniPalette[int(miniParts.y)]*miniWeights.y
             +miniPalette[int(miniParts.z)]*miniWeights.z;
    }
  `
  const moveVertex = `
    vec3 miniRest=(miniBind*vec4(transformed,1.)).xyz;
    transformed=(miniInverse*miniPose()*vec4(miniRest,1.)).xyz;
  `
  // A hinge rotates the lighting as well as the silhouette. Use inverse-
  // transposed bind matrices for normals on non-uniformly scaled nodes.
  const moveNormal = `
    vec3 miniNormal=transpose(mat3(miniInverse))*objectNormal;
    objectNormal=normalize(transpose(mat3(miniBind))*mat3(miniPose())*miniNormal);
  `
  mesh.customDepthMaterial = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    alphaTest: mat.alphaTest,
    map: mat.map || null,
  })
  for (const target of [mat, mesh.customDepthMaterial]) {
    const compile = target.onBeforeCompile
    const key = target.customProgramCacheKey() + '-micro-' + rig.palette.length
    target.customProgramCacheKey = () => key
    target.onBeforeCompile = function (shader, ...args) {
      compile.call(this, shader, ...args)
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        define +
        shader.vertexShader
          .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n' + moveVertex)
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + moveNormal)
    }
  }
  if (id === 'ladybug') carapace(mat)
  if (id === 'rhyothemis') {
    const compile = mat.onBeforeCompile
    mat.customProgramCacheKey = () => 'mini-dragon-' + rig.palette.length
    mat.onBeforeCompile = function (shader, ...args) {
      compile.call(this, shader, ...args)
      shader.vertexShader =
        'varying vec3 wingRest;\n' +
        shader.vertexShader.replace(
          'transformed=(miniInverse*miniPose()',
          'wingRest=miniRest/miniSpan;transformed=(miniInverse*miniPose()',
        )
      shader.fragmentShader =
        'varying vec3 wingRest;\n' +
        shader.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `
          #include <normal_fragment_maps>
          float foil=smoothstep(.071,.196,abs(wingRest.x));
          float angle=1.-abs(dot(normal,normalize(vViewPosition)));
          diffuseColor.rgb+=foil*mix(vec3(.012,.044,.087),vec3(.062,.011,.089),angle)*.87;
        `,
        )
    }
  }
}
// The two elytra meet under the spot nearest the pronotum. The bind-space
// coordinates keep the hairline and the surface pits attached as the bug moves.
function carapace(mat) {
  const compile = mat.onBeforeCompile
  mat.roughness = 0.331
  mat.customProgramCacheKey = () => 'coccinella'
  mat.onBeforeCompile = (shader, ...args) => {
    compile.call(mat, shader, ...args)
    shader.vertexShader =
      'varying vec3 caseLocal;\n' +
      shader.vertexShader.replace(
        'transformed=(miniInverse*miniPose()',
        'caseLocal=miniRest/miniSpan;transformed=(miniInverse*miniPose()',
      )
    shader.fragmentShader =
      'varying vec3 caseLocal;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    #include <map_fragment>
    float roof=(1.-smoothstep(.092,.132,caseLocal.z))*smoothstep(.28,.72,caseLocal.y);
    float suture=abs(caseLocal.x)*1.22;
    float core=1.-smoothstep(.001,.0036,suture);
    float lip=1.-smoothstep(.002,.009,suture);
    vec3 shell=diffuseColor.rgb;
    float scarlet=smoothstep(.005,.108,shell.r-shell.g)*smoothstep(.01,.165,shell.r);
    shell=mix(shell,shell*vec3(.873,.128,.294)+vec3(.008,.002,.003),scarlet);
    float dark=1.-smoothstep(.002,.079,shell.r);
    shell=shell*(1.-.81*roof*core)*(1.-.31*roof*lip);
    shell+=dark*vec3(.008,.008,.007);
    diffuseColor.rgb=shell;
  `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
    #include <normal_fragment_maps>
    vec3 micro=caseLocal*vec3(427.,169.,382.);
    vec3 grit=sin(micro*2.92+sin(micro.zxy*3.61)+2.*cos(micro.yzx*5.36));
    vec3 along=normalize(dFdx(caseLocal.x)*dFdx(-vViewPosition)+dFdy(caseLocal.x)*dFdy(-vViewPosition)+vec3(1.e-13));
    normal=normalize(normal+grit*.018-along*sign(caseLocal.x)*.47*roof*(lip-core));
    diffuseColor.rgb*=1.-.135*smoothstep(.75,1.,grit.x*grit.y);
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    vec3 bounced=reflect(-normalize(vViewPosition),normal);
    float fres=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.);
    float shade=smoothstep(.16,.85,bounced.y+.38*bounced.x);
    float strip=1.-smoothstep(.038,.128,abs(bounced.x+.236*bounced.y+.18));
    outgoingLight+=vec3(.7,.78,.89)*(.012+.189*fres+shade*(.052+strip*.146))*(1.-.69*roof*core);
    #include <opaque_fragment>
  `,
        )
  }
}

// Procedural animals are authored in millimetres. Preserve this local space,
// including any parent transforms, when an individual part shares a material.
export function bindParts(frame, part, profile) {
  const rig = skeleton(frame, 1, 1, 1, profile)
  frame.updateWorldMatrix(true, true)
  part.traverse((mesh) => {
    if (!mesh.isMesh) return
    const source = mesh.material
    const copy = source.clone()
    copy.onBeforeCompile = source.onBeforeCompile
    const key = source.customProgramCacheKey()
    copy.customProgramCacheKey = () => key
    mesh.material = copy
    bindScan(mesh, frame, rig)
  })
  return rig.pose
}
