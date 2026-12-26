import * as T from './three.module.min.js'

// Coordinates and masks below are relative to the measured body, with the
// underside at y = 0 and the snout at +Z. Apply after any native skinning.
// Only like anatomies share a shader. Fin placement, proportions and timing
// are per-specimen uniforms, including independent phase for each schoolmate.
const declarations = `
 uniform mat4 toBody,fromBody;
 uniform vec3 span;
 uniform float shoulderWidth;
 uniform vec4 swimCycle,swimPath,tailMotion,finMotion,detail,shape;
 mat2 hinge(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
 float band(float a,float b,float w,float t){
   return smoothstep(a-w,a,t)*(1.-smoothstep(b,b+w,t));
 }
`
const start = `
 vec3 p=(toBody*vec4(transformed,1.)).xyz;
 vec3 q=p/span;
 float t=swimCycle.x, phase=swimCycle.y, drive=swimCycle.z, rudder=swimCycle.w;
 float activity=swimPath.x, push=swimPath.y, arc=swimPath.z, coast=swimPath.w;
 float side=2.*smoothstep(-.076,.076,q.x)-1., flank=abs(q.x);
 float h=span.y, L=span.z, W=span.x;
`
const turn = `
 // Constant-curvature arc through the trunk. Preserve its length through a
 // corner instead of pivoting the head and tail together around a pin.
 float dZ=p.z-L*.049;
 // Continue the neck tangent through the skull, bill or tusk without bending it.
 float spine=min(.102*L,dZ), headroom=dZ-spine;
 float theta=arc*spine/L;
 float sn=sin(theta), cs=cos(theta);
 p.xz=vec2(cs*p.x+headroom*sn+spine*theta*(.5-.041667*theta*theta),
           L*.049+headroom*cs+spine*(1.-theta*theta*(.166667-.008333*theta*theta))-sn*p.x);
`
const end = `
 transformed=(fromBody*vec4(p,1.)).xyz;
`
const tail = `
 float aft=max(0.,(tailMotion.x-q.z)/(.5+tailMotion.x));
 float cycle=phase+tailMotion.z*(q.z+.21);
 float sweep=tailMotion.y*drive*sin(cycle+.19*sin(cycle));
 float root=tailMotion.x*L;
 float bend=pow(aft,1.36)*sweep;
 p.xz=hinge(bend)*(p.xz-vec2(0.,root))+vec2(0.,root);
 float tip=smoothstep(.312,.477,-q.z);
 p.xz=hinge(.39*tailMotion.y*drive*sin(cycle-.74)*tip)*(p.xz+vec2(0.,.367*L))-vec2(0.,.367*L);
 p.x-=L*tailMotion.w*drive*sin(phase+.66)*smoothstep(-.116,.43,q.z);
`
const pectorals = `
 // Rotation about the shoulder, feathering the thin outer part on recovery.
 float shoulder=finMotion.x;
 float paddle=band(shoulder-.105,shoulder+.038,.116,q.z)
             *smoothstep(shoulderWidth+.051,shoulderWidth+.265,flank)*(1.-smoothstep(.625,.85,q.y));
 float pulse=sin(t*(3.52+finMotion.z*1.65)+1.08*sin(.45*t));
 float fan=finMotion.y*paddle;
 float scull=phase*finMotion.z+side*(1.146+.24*rudder)+2.36*(q.z-shoulder);
 vec3 pin=vec3(side*shoulderWidth*W,h*.442,L*(shoulder+.033));
 float brake=coast+.39*abs(rudder);
 p.xy=hinge(side*fan*(sin(scull)+.42*rudder*side))*(p.xy-pin.xy)+pin.xy;
 p.xz=hinge(side*fan*(.84*cos(scull)+.74*brake))*(p.xz-pin.xz)+pin.xz;
 float gill=band(shoulder+.039,shoulder+.11,.064,q.z)*band(.358,.61,.144,q.y);
 p.x*=1.+finMotion.w*gill*pulse;
`
const feeding = `
 // Adjustable snout, operculum and lower jaw masks.
 float face=smoothstep(.291,.475,q.z);
 float lip=face*(1.-smoothstep(.393,.581,q.y));
 p.z+=L*detail.x*.143*face*activity;
 p.y-=h*detail.x*lip*(activity+.125*pulse);
 if(shape.w>0.){
   // Move the feeding jaws beneath the goblin shark's rigid blade-like rostrum.
   float launch=pow(activity,6.);
   float jaw=band(.329,.386,.044,q.z)*(1.-smoothstep(.335,.494,q.y));
   p.z+=L*shape.w*jaw*launch;
   p.y-=h*.069*jaw*launch;
 }
 if(shape.w<0.){
   // Fast pelagic fish draw back the paired fins as the tail takes over.
   float fin=paddle*shape.w*push;
   p.xz=hinge(-side*fin)*(p.xz-pin.xz)+pin.xz;
 }
 if(detail.y>.0){
    float chin=smoothstep(.261,.446,q.z)*(1.-smoothstep(.394,.594,q.y));
    vec2 jaw=span.yz*vec2(.451,.321);
    p.yz=hinge(-chin*detail.y*(.97+.16*pulse-.4*activity))*(p.yz-jaw)+jaw;
 }
 if(detail.z>.0){
    float barbel=smoothstep(.291,.42,q.z)*smoothstep(.219,.451,flank);
    p.y+=h*detail.z*barbel*sin(t*4.73+side*2.15+q.z*17.);
 }
 if(detail.w>.0){
    float fringe=smoothstep(.679,.974,q.y);
    p.x+=h*detail.w*fringe*sin(phase*.74+q.z*6.86);
 }
 float sword=shape.x*smoothstep(.187,.47,-q.z);
 p.x+=L*sword*.207*drive*sin(phase+q.z*8.15-.97);
 float anal=smoothstep(.6,.946,1.-q.y)*band(-.248,-.14,.074,q.z);
 p.x+=h*shape.y*anal*sin(phase*1.33+q.z*11.06);
 float sieve=smoothstep(.123,.36,q.z)*(1.-smoothstep(.21,.471,q.y));
 p.y-=shape.z*h*sieve*(.011*pulse+.013*activity);
`
const styles = {
  fish: tail + pectorals + feeding,
  rig:
    pectorals +
    `
    // The hammerhead scans laterally while keeping the gill region stable.
    float scan=smoothstep(.183,.417,q.z)*shape.w;
    vec2 pivot=vec2(0.,L*.188);
    p.xz=hinge(scan*(sin(.67*phase)+.47*rudder))*(p.xz-pivot)+pivot;
  `,
  fluke: `
    float aft=max(0.,(tailMotion.x-q.z)/(.5+tailMotion.x));
    float cycle=phase+tailMotion.z*(q.z+.163);
    // Flatten the fixed downstroke of the scanned dugong before adding heave.
    float trim=shape.z*smoothstep(.144,.453,-q.z);
    // Keep the grazing muzzle down, release the fixed arch over the shoulder.
    if(shape.z>0.)p.y-=h*.089*exp(-13.1*(q.z-.083)*(q.z-.083));
    vec2 root=vec2(h*shape.y,L*tailMotion.x);
    float arch=tailMotion.y*pow(aft,1.17)*drive*sin(cycle)+trim;
    p.yz=hinge(arch)*(p.yz-root)+root;
    float blade=smoothstep(.256,.464,-q.z);
    vec2 axis=vec2(h*shape.y,L*-.343);
    p.yz=hinge(blade*(.164*drive*sin(cycle-.93)+.39*trim))*(p.yz-axis)+axis;
    p.y-=L*tailMotion.w*drive*sin(phase+1.23)*smoothstep(-.065,.398,q.z);
    float fin=smoothstep(.154,.439,flank)*band(finMotion.x-shape.x,finMotion.x+.059,.098,q.z);
    vec3 anchor=vec3(.143*side*W,shape.y*h,finMotion.x*L);
    float lift=sin(phase*finMotion.z+.45*side)+side*rudder*.53;
    p.xy=hinge(side*fin*finMotion.y*lift)*(p.xy-anchor.xy)+anchor.xy;
    p.xz=hinge(fin*side*shape.w*cos(phase*.469+.31*side))*(p.xz-anchor.xz)+anchor.xz;
  `,
  ray: `
    float outer=smoothstep(.067,.465,flank);
    float fin=flank*2.;
    if (shape.x>0.){
      float wave=phase+shape.z*(q.z-.18)-shape.w*fin;
      float angle=shape.x*drive*(.37+.63*outer)*sin(wave);
      vec2 fulcrum=vec2(side*.083*W,.459*h);
      float hold=smoothstep(.09,.246,flank);
      p.xy=hinge(side*angle*hold)*(p.xy-fulcrum)+fulcrum;
      p.y+=W*shape.y*outer*(.154*sin(wave-.64)-rudder*side*.108);
    }
    float tail=smoothstep(.017,.496,-q.z);
    p.x+=L*.026*tail*sin(.78*t+q.z*6.8);
    p.y+=L*.019*tail*cos(1.13*t+q.z*7.9);
  `,
  ribbon:
    pectorals +
    `
    float wave=phase+tailMotion.z*q.z;
    float main=1.-smoothstep(-.41,tailMotion.x,q.z);
    float bend=drive*(tailMotion.w+tailMotion.y*main);
    p.x+=L*bend*sin(wave);
    p.y+=h*(.033+.042*main)*drive*sin(wave+.39*t);
    p.z+=L*main*.055*drive*drive*(1.+.174*sin(2.*wave));
    vec2 root=span.yz*vec2(.48,.425);
    float jaw=smoothstep(.398,.476,q.z)*(1.-smoothstep(.418,.674,q.y));
    p.yz=hinge(-detail.y*jaw*(.53+.47*sin(2.07*t)))*(p.yz-root)+root;
    p.y+=h*detail.z*smoothstep(.426,.474,q.z)*sin(t*5.31+side+q.x*18.);
  `,
  puffer:
    tail +
    `
    // Rows of median fins and paired paddles propel a stiff, round trunk.
    float dorsal=smoothstep(.218,.393,abs(q.y-.49))*band(-.339,-.094,.068,q.z);
    float paddle=smoothstep(.272,.454,flank)*band(.021,.162,.116,q.z);
    float beat=phase*finMotion.z;
    p.x+=L*dorsal*.031*sin(beat+q.z*11.2+q.y*2.8);
    p.z+=L*paddle*finMotion.y*.108*sin(beat+side*1.74+q.z*8.37);
    p.y+=h*paddle*finMotion.y*.136*cos(beat+.93*side);
    p.x*=1.+finMotion.w*.34*sin(t*2.98)*band(.094,.232,.057,q.z);
  `,
  lionfish:
    tail +
    `
    float veil=smoothstep(.212,.476,flank)*band(-.128,.21,.091,q.z);
    float scull=.84*phase+q.z*12.3+.64*side;
    vec2 rootFin=vec2(side*.122*W,.18*L);
    p.xz=hinge(side*veil*(.148*cos(scull)+.184*activity))*(p.xz-rootFin)+rootFin;
    p.y+=h*.052*veil*sin(scull);
    float spines=smoothstep(.69,.981,q.y);
    p.x+=W*spines*.019*sin(.96*t+5.25*q.z);
    p.x*=1.+.024*sin(t*3.47)*band(.163,.291,.045,q.z);
  `,
  upright: `
    // The tail stays coiled while dorsal beats and tiny pectorals steer.
    float tail=1.-smoothstep(.062,.447,q.y);
    vec2 curl=span.yz*vec2(.26,-.16);
    p.yz=hinge(tail*(.107*sin(.72*t)+.126*activity))*(p.yz-curl)+curl;
    p.x+=W*.16*tail*sin(.847*t+q.y*5.1);
    float ridge=smoothstep(.263,.41,-q.z)*band(.39,.553,.081,q.y);
    float ear=band(.725,.831,.05,q.y)*smoothstep(.244,.458,flank);
    p.x+=W*.114*ridge*sin(57.34*t+q.y*20.);
    p.z+=L*.022*ear*sin(44.3*t+side*1.3);
    vec2 neck=span.yz*vec2(.72,.087);
    p.yz=hinge((.085*activity+.043*cos(phase))*smoothstep(.677,.816,q.y))*(p.yz-neck)+neck;
  `,
  cephalopod: `
    float rim=smoothstep(shape.x,.486,flank)*(1.-smoothstep(-.075,.064,q.z));
    float wave=phase+q.z*shape.z+side*.388;
    p.y+=W*shape.y*rim*sin(wave)*(.65+.35*drive);
    p.x*=1.-.065*rim*(.5+.5*cos(wave*2.));
    float mantle=(1.-smoothstep(-.083,.022,q.z))*(1.-rim);
    p.x*=1.+mantle*.031*sin(t*2.84);
    p.y+=(q.y-.519)*h*.069*mantle*sin(t*2.84);
    float arm=smoothstep(-.01,.473,q.z);
    float lane=atan(q.x,.067+q.y*.38);
    p.x+=W*shape.w*arm*sin(t*2.27-8.68*q.z+lane*.64);
    p.y+=h*.108*arm*cos(t*2.52-q.z*8.67+side*.88);
    p.z-=L*.028*arm*activity;
  `,
  octopus: `
    float breath=sin(t*1.68+.21*sin(.48*t));
    float bulb=1.-smoothstep(-.298,-.117,q.z);
    p.x*=1.+.041*bulb*breath;
    p.y*=1.+.057*bulb*breath;
    float arm=smoothstep(-.137,.422,q.z);
    float lane=atan(q.x,max(.018,.19+q.z));
    float stroke=1.28*t+lane*5.32-7.22*q.z;
    float grasp=arm*arm*pow(.5+.5*cos(stroke+.72*sin(.67*t)),2.);
    p.x+=W*arm*(.054*sin(stroke)+.036*sin(stroke*.49));
    p.y+=h*(.226*grasp+.032*arm*(1.+sin(stroke)));
    p.z+=L*arm*(.016*sin(.96*t+lane*3.18)-.066*grasp);
  `,
  angler: `
    float inhale=sin(1.62*t+.22*sin(.57*t));
    float cheek=band(-.109,.25,.16,q.z);
    p.x*=1.+.022*cheek*inhale;
    p.y*=1.+(.016*smoothstep(-.062,.25,q.z)+.012*cheek)*inhale;
    float chin=smoothstep(.29,.466,q.z)*(1.-smoothstep(.379,.521,q.y));
    vec2 jaw=span.yz*vec2(.47,.344);
    p.yz=hinge(-chin*(.31+.077*inhale-.193*activity))*(p.yz-jaw)+jaw;
    float lure=smoothstep(.814,.962,q.y)*smoothstep(.263,.455,q.z);
    float wiggle=3.63*t+1.37*sin(2.22*t);
    p.x+=W*.072*lure*sin(wiggle);
    p.y+=h*.093*lure*cos(wiggle*.73);
    p.z+=L*.016*lure*sin(2.142*t);
    p.x+=L*.014*smoothstep(.276,.487,-q.z)*activity;
  `,
  horseshoe: `
    // In this scan +Z points toward the telson. Keep the two shell plates rigid.
    // Restore the missing taper of the terminal spine while keeping its
    // overall measured length from head shield to tail tip.
    float stem=smoothstep(.297,.499,q.z);
    float telson=clamp((q.z-.291)/.209,0.,1.);
    p.z=L*(q.z-.139*min((q.z+.5)/.791,1.-telson));
    vec2 spineCenter=vec2(-.013*W,h*(.446-.111*telson));
    p.xy=mix(p.xy,spineCenter,.92*stem);
    float tail=smoothstep(.192,.305,q.z);
    vec2 hingePt=vec2(0.,L*.138);
    p.xz=hinge(.149*tail*sin(.71*t+.34*sin(t)))*(p.xz-hingePt)+hingePt;
    p.y+=h*tail*.123*smoothstep(.2,.48,q.z)*(.5+.5*cos(1.075*t));
    float pad=(1.-smoothstep(.14,.343,q.y))*band(-.26,.158,.061,q.z);
    float stroke=phase+q.z*27.+side*1.57;
    p.y+=h*.039*pad*push*max(0.,sin(stroke));
    p.z+=L*.022*pad*push*rudder*cos(stroke);
  `,
  kingCrab: `
    float reach=smoothstep(.079,.302,flank);
    float leg=reach*(1.-smoothstep(.422,.748,q.y));
    float stroke=phase+3.46*atan(q.z-.145,max(.023,flank))+side*1.57;
    float walk=push*leg;
    p.y+=h*.112*walk*max(0.,sin(stroke));
    p.x-=W*.028*walk*rudder*cos(stroke);
    p.z+=L*.039*walk*sin(stroke-.41);
    float claw=smoothstep(.135,.378,-q.z)*band(.035,.145,.074,flank);
    p.y+=h*.105*claw*(.51+.49*sin(1.31*t+1.346*side));
    p.x+=side*W*.021*claw*sin(.92*t+1.47*side);
    float pincer=smoothstep(.339,.439,-q.z)*claw;
    p.x+=side*W*.019*pincer*smoothstep(.074,.116,flank)*(.5+.5*cos(t*2.351+1.74*side));
  `,
  spiny: `
    float high=smoothstep(.651,.854,q.y+.574*max(-q.z,0.));
    float feeler=high*smoothstep(-.346,.394,-q.z);
    float feet=smoothstep(.138,.331,flank)*(1.-smoothstep(.19,.536,q.y));
    float walk=sin(phase+q.z*24.33+side*1.57);
    p.y+=h*(feeler*.061*sin(t*1.62+side*.58)+feet*.074*push*max(0.,walk));
    p.x+=W*.097*feeler*sin(t*1.071+side*2.271+q.z*2.38);
    p.z-=L*.028*feet*push*rudder*cos(phase+q.z*24.33+side*1.57);
    p.y+=h*.03*smoothstep(.312,.462,-q.z)*activity;
  `,
  cray: `
    float edge=smoothstep(.082,.295,flank);
    float leg=edge*(1.-smoothstep(.294,.536,q.y))*(1.-smoothstep(.043,.235,q.z));
    float claw=edge*smoothstep(.062,.377,q.z);
    float stepAngle=phase+q.z*26.+side*1.43;
    float reach=.5+.5*sin(t*1.456+1.51*side+.53*sin(.46*t));
    p.y+=h*(.076*leg*push*max(0.,sin(stepAngle))+.105*claw*reach);
    p.z-=L*.023*leg*push*rudder*cos(stepAngle);
    p.x+=W*side*.073*claw*(reach-.5);
    float palp=smoothstep(.286,.485,q.z)*(1.-smoothstep(.119,.27,flank));
    float whip=smoothstep(.73,.939,q.y)*smoothstep(.166,.389,flank);
    p.x+=W*(.084*palp*sin(2.5*t+q.x*22.)+.054*whip*sin(1.81*t+side*1.49-q.z*4.));
    p.y+=h*.072*whip*cos(t*1.52+side*.847+q.z*7.16);
  `,
  seaStar: `
    float radius=length(q.xz);
    float spoke=atan(q.z,q.x);
    float edge=smoothstep(.234,.476,radius);
    float probe=pow(.5+.5*cos(phase-spoke+.27*sin(2.*spoke)),4.);
    p.y+=h*edge*(.084*probe+.018*activity);
    p.xz*=1.+.021*edge*probe;
  `,
  bivalve: `
    // Keep the hinge embedded. Only the mantle retreats across the scalloped lip.
    float open=smoothstep(.245,.895,q.y);
    float retract=.117*activity;
    float puff=.008*sin(phase*2.51+q.x*3.5);
    p.z*=1.+open*(puff-retract);
    if(shape.x>.5){
      p.z*=1.+.036*sin(phase*1.73+q.x*3.12)-.151*activity;
      p.y+=h*(puff-.075*activity);
    }
  `,
}

function vector(values) {
  return new T.Vector4(...values)
}
export function aquaticPose(a, profile) {
  const cycle = new T.Vector4(),
    path = new T.Vector4()
  const common = {
    span: { value: new T.Vector3(a.w, a.h, a.d) },
    shoulderWidth: { value: a.name === 'clown' ? 0.423 : 0.196 },
    swimCycle: { value: cycle },
    swimPath: { value: path },
    tailMotion: { value: vector(profile.caudal) },
    finMotion: { value: vector(profile.pectoral) },
    detail: {
      value: vector([profile.snout || 0, profile.jaw || 0, profile.whiskers || 0, profile.crest || 0]),
    },
  }
  const family = profile.family
  const values = profile.whale ||
    profile.skirt ||
    profile.ray || [
      profile.sword || 0,
      profile.anal || 0,
      profile.sieve || 0,
      profile.scan || profile.projection || 0,
    ]
  const deform = start + styles[family] + (profile.swim.curve > 0 ? turn : '') + end
  a.home.updateWorldMatrix(true, true)
  const basis = a.body.matrixWorld.clone().invert()
  a.raw.traverse((m) => {
    if (!m.isMesh) return
    const toBody = basis.clone().multiply(m.matrixWorld)
    const uniforms = {
      ...common,
      toBody: { value: toBody },
      fromBody: { value: toBody.clone().invert() },
      shape: { value: vector(m.material.name === 'Mantle' ? [1, 0, 0, 0] : values) },
    }
    const hook = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        declarations +
        shader.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n' + deform)
    }
    // Keep the depth pass aligned with the visible outline of the fins.
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
    for (const material of [m.material, m.customDepthMaterial]) {
      material.onBeforeCompile = hook
      material.customProgramCacheKey = () => 'aquatic-' + family
    }
    m.frustumCulled = false
  })
  return (state) => {
    cycle.set(state.clock, state.beat, state.effort, state.turn)
    path.set(state.event, state.push, state.arc, state.coast)
  }
}
