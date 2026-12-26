import * as T from './three.module.min.js'
import {
  tissues,
  patterns,
  baseTissue,
  tissuesEnd,
  tissueDeclarations,
  surfaceNormal,
  wetLight,
} from './waterskin.js'

// Layer an iris, a pupil and a curved reflective cornea over the measured
// socket. The horizontal pupil of an octopus and the W of a cuttlefish
// have different apertures even from oblique viewing directions.
const opticDeclarations = `
  varying vec2 irisPoint;
  uniform vec3 irisTone;
  uniform vec2 aperture;
`
const optic = `
 vec2 lensPoint=irisPoint;
 float rad=length(lensPoint);
 float angle=atan(lensPoint.y,lensPoint.x);
 vec2 center=lensPoint;
 if(aperture.y>.5)center.y*=2.38;
 if(aperture.y>1.5&&aperture.y<2.5)center.y+=.21*cos(lensPoint.x*11.)+.045;
 if(aperture.y>2.5)center.y+=.083*cos(lensPoint.x*14.);
 float pupil=smoothstep(aperture.x-.032,aperture.x+.019,length(center));
 float fibers=.78+.12*sin(31.*angle+rad*3.48)+.09*sin(83.*angle+2.7*sin(angle*11.));
 fibers=mix(fibers,.81,smoothstep(.04,.18,fwidth(rad)));
 float border=smoothstep(.745,.91,rad);
 float pigment=(1.03-.52*lensPoint.y)*fibers;
 vec3 stromal=irisTone*pigment*(.88+.23*sin(rad*25.));
 vec3 base=mix(vec3(.002,.003,.006),stromal,pupil);
 diffuseColor.rgb=mix(base,irisTone*.087,border);
`
const lightOnEye = `
 vec3 reflection=reflect(-normalize(vViewPosition),normal);
 float arc=clamp(.17+reflection.y*1.25,0.,1.);
 vec2 spot=irisPoint-vec2(-.206,.216);
 float bright=1.-smoothstep(.049,.118,length(spot));
 bright+=.23*exp(-19.*dot(spot,spot));
 bright*=1.-smoothstep(.1,.52,fwidth(irisPoint.x)+fwidth(irisPoint.y));
 float horizon=smoothstep(.27,.59,reflection.y)*(1.-smoothstep(.57,.84,reflection.y));
 outgoingLight+=vec3(.69,.87,1.)*((arc*.032+horizon*.055)*(1.-border)+bright*.71);
`

function optical(shader, iris) {
  shader.uniforms.irisTone = { value: iris.color }
  shader.uniforms.aperture = { value: new T.Vector2(iris.pupil, iris.shape) }
  shader.vertexShader =
    'varying vec2 irisPoint;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n irisPoint=uv;')
  shader.fragmentShader =
    opticDeclarations +
    shader.fragmentShader
      .replace('#include <map_fragment>', optic)
      .replace('#include <opaque_fragment>', lightOnEye + '\n#include <opaque_fragment>')
}

function coat(shader, uniforms, surface) {
  Object.assign(shader.uniforms, uniforms)
  shader.vertexShader =
    'attribute vec3 anatomy; varying vec3 reefSite;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n reefSite=vec3(anatomy.x,anatomy.y*2.+.5,anatomy.z);',
    )
  shader.fragmentShader =
    tissueDeclarations +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' + baseTissue + patterns[surface] + tissuesEnd,
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + surfaceNormal)
      .replace('#include <opaque_fragment>', wetLight + '\n#include <opaque_fragment>')
}

const membranes = new Set(['bluegill', 'gar', 'bass', 'pumpkinseed', 'eel', 'striper', 'neon'])
export function aquaticFinish(a) {
  const profile = tissues[a.name]
  const { surface, pattern, grain, strength, height, shine, roughness, transmission } = profile
  const bodyField = { value: new T.Vector4(pattern, a.d, a.h / a.d, a.w / a.d) }
  const skinParams = { value: new T.Vector4(grain, strength, height, shine) }
  a.raw.traverse((m) => {
    if (!m.isMesh || !m.visible) return
    const iris = m.userData.iris
    const material = m.material
    const before = material.onBeforeCompile
    const key = material.customProgramCacheKey()
    if (iris) {
      material.customProgramCacheKey = () => key + '-cornea'
      material.onBeforeCompile = function (shader, renderer) {
        before.call(this, shader, renderer)
        optical(shader, iris)
      }
      return
    }
    if (membranes.has(a.name)) material.alphaTest = 0.002
    if (
      !m.geometry.attributes.anatomy ||
      material.transparent ||
      material.name === 'Tooth' ||
      /Eye|eye|Lens/.test(material.name)
    )
      return
    material.roughness = roughness
    material.flatShading = false
    const controls = {
      bodyField,
      skinParams,
      materialVeil: { value: transmission },
      mantleSurface: { value: material.name === 'Mantle' ? 1 : 0 },
    }
    material.customProgramCacheKey = () => key + '-skin-' + surface
    material.onBeforeCompile = function (shader, renderer) {
      before.call(this, shader, renderer)
      coat(shader, controls, surface)
    }
  })
}
