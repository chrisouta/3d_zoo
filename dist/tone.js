import * as T from './three.module.min.js'
// Khronos Neutral subtracts the same Fresnel offset from every channel. In a
// dim scene that can remove all of the weakest one: black fur turns navy and
// moss turns mustard. Apply the toe to luminance and scale the colour instead,
// so shadows gain contrast without a change of hue. Highlights roll off as before.
const neutral = `
vec3 CustomToneMapping(vec3 color){
  const float start=.76,desaturation=.15,toe=.7;
  color*=toneMappingExposure;
  float y=max(1.e-5,dot(color,vec3(.2126,.7152,.0722)));
  color*=1.-toe*(y<.08?1.-6.25*y:.04/y);
  float peak=max(color.r,max(color.g,color.b));
  if(peak<start)return color;
  float d=1.-start,top=1.-d*d/(peak+d-start);
  color*=top/peak;
  return mix(color,vec3(top),1.-1./(desaturation*(peak-top)+1.));
}`
const chunk = T.ShaderChunk.tonemapping_pars_fragment
const stub = /vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{\s*return color;\s*\}/
if (!stub.test(chunk)) throw Error('Unexpected tone mapping chunk')
T.ShaderChunk.tonemapping_pars_fragment = chunk.replace(stub, neutral)
export const toneMapping = T.CustomToneMapping
