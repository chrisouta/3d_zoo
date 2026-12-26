// The local bind frame is centred horizontally, with feet at zero and the
// muzzle along +Z. Each profile supplies measured pivots and skin weights.
// Animating four quaternions on the CPU avoids both per-vertex clocks and
// changes of body scale. The surface and depth passes use the same pose.
import * as T from './three.module.min.js'
import { landPoses } from './landposes.js'
import { animateRig } from './landrigs.js'
import { player } from './landtiming.js'

const states = new WeakMap()

const skin = `
attribute vec4 landWeights;
uniform mat4 landBind, landUnbind;
uniform vec3 landPivot[4];
uniform vec4 landTurn[4];
vec3 landRotate(vec4 q, vec3 v) {
  return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);
}
void landPose(inout vec3 localPosition, out vec4 orientation) {
  vec3 p=(landBind*vec4(localPosition,1.)).xyz;
  orientation=vec4(0.,0.,0.,1.);
  for (int i=3;i>=0;i--) {
    float weight=landWeights[i];
    if(weight>0.0) {
      vec4 turn=normalize(mix(vec4(0.,0.,0.,1.),landTurn[i],weight));
      p=landPivot[i]+landRotate(turn,p-landPivot[i]);
      orientation=vec4(turn.w*orientation.xyz+orientation.w*turn.xyz+cross(turn.xyz,orientation.xyz),
                      turn.w*orientation.w-dot(turn.xyz,orientation.xyz));
    }
  }
  localPosition=(landUnbind*vec4(p,1.)).xyz;
}
`

function controller(profile, phase, span, amount) {
  const turns = Array.from({ length: 4 }, () => new T.Quaternion())
  const pivots = turns.map((_, i) => new T.Vector3(...(profile.pivots[i] || [0, 0, 0])).multiply(span))
  const euler = new T.Euler(0, 0, 0, 'YXZ')
  const rad = (Math.PI / 180) * amount
  function move(i, yaw = 0, pitch = 0, roll = 0) {
    turns[i].setFromEuler(euler.set(pitch * rad, yaw * rad, roll * rad, 'YXZ'))
  }
  const play = player(profile.period, phase, (t, clock) => profile.pose(t, move, clock))
  return { turns, pivots, play }
}

function bindWeights(mesh, profile, bind, span) {
  // Herd members share geometry. Dividing by the measured dimensions removes
  // the juvenile's scale, so they also share these four normalised weights.
  if (mesh.geometry.hasAttribute('landWeights')) return
  const p = new T.Vector3()
  const positions = mesh.geometry.attributes.position
  const weights = new Uint8Array(4 * positions.count)
  for (let i = 0; i < positions.count; i++) {
    p.fromBufferAttribute(positions, i).applyMatrix4(bind).divide(span)
    const current = profile.skin(p.x, p.y, p.z, mesh.material.name)
    for (let n = 0; n < current.length; n++)
      weights[i * 4 + n] = Math.round(255 * Math.max(0, Math.min(1, current[n])))
  }
  mesh.geometry.setAttribute('landWeights', new T.BufferAttribute(weights, 4, true))
}

export function landMotion(mesh, body, name, phase, w, h, d, mode, amount = 1) {
  const profile = landPoses[name]
  if (!profile) return false
  if (!mode) return true
  const span = new T.Vector3(w, h, d)
  const bind = body.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  bindWeights(mesh, profile, bind, span)
  if (!states.has(body)) states.set(body, controller(profile, phase, span, amount))
  const state = states.get(body)
  const uniforms = {
    landBind: { value: bind },
    landUnbind: { value: bind.clone().invert() },
    landPivot: { value: state.pivots },
    landTurn: { value: state.turns },
  }
  mesh.customDepthMaterial = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    alphaTest: mesh.material.alphaTest,
    map: mesh.material.map || null,
    side: mesh.material.side,
  })
  for (const mat of [mesh.material, mesh.customDepthMaterial]) {
    mat.customProgramCacheKey = () => 'isle-land-joints'
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      const depth = mat === mesh.customDepthMaterial
      if (depth) {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <skinning_vertex>',
          `
          #include <skinning_vertex>
          vec4 landQ;
          landPose(transformed,landQ);
        `,
        )
      } else {
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <defaultnormal_vertex>',
            `
          vec4 landQ;
          vec3 articulated=position;
          landPose(articulated,landQ);
          objectNormal=transpose(mat3(landBind))*landRotate(landQ,transpose(mat3(landUnbind))*objectNormal);
          #ifdef USE_TANGENT
            objectTangent=mat3(landUnbind)*landRotate(landQ,mat3(landBind)*objectTangent);
          #endif
          #include <defaultnormal_vertex>
        `,
          )
          .replace('#include <begin_vertex>', 'vec3 transformed=articulated;')
      }
      shader.vertexShader = skin + shader.vertexShader
    }
  }
  return true
}

export function landAnimator(rig) {
  return states.get(rig.body)?.play || animateRig(rig)
}
