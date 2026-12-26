import * as T from './three.module.min.js'
import { dice, mix, clamp, TAU } from './landforms.js'

let relief
// Periodic, mipmapped material functions generated once. R follows the
// guard hairs, G models curled wool, B is creased skin, A small-grain down.
function grain() {
  if (relief) return relief
  const r = dice(9531004),
    N = 512
  const data = new Uint8Array(N * N * 4)
  const field = new Float32Array(65536)
  for (let i = 0; i < field.length; i++) field[i] = r()
  const lerp = (t) => t * t * (3 - 2 * t)
  function value(x, y, a, b = a) {
    const u = x * a,
      v = y * b,
      p = Math.floor(u),
      q = Math.floor(v)
    const l = lerp(u - p),
      h = lerp(v - q)
    const p0 = p & (a - 1),
      p1 = (p + 1) & (a - 1),
      q0 = (q & (b - 1)) * 256,
      q1 = ((q + 1) & (b - 1)) * 256
    return mix(mix(field[q0 + p0], field[q0 + p1], l), mix(field[q1 + p0], field[q1 + p1], l), h)
  }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const k = (i + j * N) * 4,
        x = i / N,
        y = j / N
      const warp = value(x, y, 8),
        u = x + 0.014 * warp + 0.004 * value(x, y, 32)
      const z = y + 0.026 * value(y, x, 8),
        fine = value(x, y, 256)
      const hair = 0.6 * value(u, y, 256, 32) + 0.28 * value(u, y, 128, 16) + 0.12 * fine
      const curl = 0.5 + 0.38 * Math.cos(TAU * value(u, z, 32)) + 0.12 * (fine - 0.5)
      const wool = 0.56 * curl + 0.29 * value(u, z, 64) + 0.15 * fine
      const fold = 1 - Math.pow(1 - Math.abs(value(u, z, 16) * 2 - 1), 5)
      const skin = 0.48 * fold + 0.31 * value(u, z, 64) + 0.21 * fine
      data[k] = 255 * clamp((hair - 0.5) * 1.46 + 0.5)
      data[k + 1] = 255 * clamp(wool)
      data[k + 2] = 255 * clamp(skin)
      data[k + 3] = 255 * (0.45 * fine + 0.23 * value(u, y, 64) + 0.32 * r())
    }
  relief = new T.DataTexture(data, N, N)
  relief.wrapS = relief.wrapT = T.RepeatWrapping
  relief.magFilter = T.LinearFilter
  relief.minFilter = T.LinearMipmapLinearFilter
  relief.generateMipmaps = true
  relief.anisotropy = 4
  relief.needsUpdate = true
  return relief
}
const shaderBody = `
  // Sample hair along the back, across the shoulder and up the face.
  vec3 coatP=vCoat.xyz*coatScale.x;
  vec3 coatBlend=abs(cross(dFdx(coatP),dFdy(coatP)));
  coatBlend/=max(dot(coatBlend,vec3(1.)),1.e-12);
  vec4 coat = texture2D(coatTex,vec2(coatP.x-.18*coatP.y,coatP.y))*coatBlend.z
            + texture2D(coatTex,vec2(coatP.y-.41*coatP.z,coatP.z))*coatBlend.x
            + texture2D(coatTex,coatP.xz)*coatBlend.y;
  float grain=(dot(coat,coatChannels)-.5)*vCoat.w;
  float coatTone=dot(diffuseColor.rgb,vec3(.269,.618,.113));
  diffuseColor.rgb+=coatScale.w*max(0.,1.-coatTone*7.)*vCoat.w;
  diffuseColor.rgb*=1.+grain*coatScale.y;
`
const bump = `
  vec3 cdx=dFdx(-vViewPosition),cdy=dFdy(-vViewPosition);
  vec3 crx=cross(cdy,normal),cry=cross(normal,cdx);
  float cdet=dot(cdx,crx);
  vec3 gradient=sign(cdet)*coatScale.z*(dFdx(grain)*crx+dFdy(grain)*cry)/max(abs(cdet),1.e-15);
  normal=normalize(normal-gradient/max(1.,3.55*length(gradient)));
`
// Object-space coordinates lock the grain to the skeleton through a turn.
export function finishSurface(m, preset, size, weights) {
  const mat = m.material
  const before = mat.onBeforeCompile
  const key = mat.customProgramCacheKey()
  const scale = new T.Vector4(preset[0], preset[1], size * preset[2], preset[3] || 0)
  const channels = new T.Vector4(...weights)
  const map = grain()
  mat.customProgramCacheKey = () => key + '-coat'
  mat.onBeforeCompile = (shader, ...args) => {
    before.call(mat, shader, ...args)
    Object.assign(shader.uniforms, {
      coatTex: { value: map },
      coatScale: { value: scale },
      coatChannels: { value: channels },
    })
    shader.vertexShader =
      'attribute vec4 coatLocal; varying vec4 vCoat;\n' +
      shader.vertexShader.replace('void main() {', 'void main() {\n vCoat=coatLocal;')
    shader.fragmentShader =
      'varying vec4 vCoat; uniform sampler2D coatTex; uniform vec4 coatScale, coatChannels;\n' +
      shader.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + shaderBody)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + bump)
  }
}
