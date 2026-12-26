import { cobraBend } from './mini-scales.js'
import { v } from './space.js'
import { ramp } from './mini-joints.js'
import { finishSkin, shape } from './mini-surface.js'
import { forms } from './mini-forms.js'

// Cell pitch in millimetres. Finer granules on a gecko, larger overlapping
// shields on a snake and broad, flatter scutes on a giant tortoise.
export const reptiles = {
  komodo: [7.1, 0.64, 0.631, 0.074, 1],
  chameleon: [1.36, 0.71, 0.606, 0.099, 2],
  tortoise: [14.1, 0.56, 0.675, 0.108, 3],
  tokay: [1.49, 0.62, 0.586, 0.133, 4],
  cobra: [4.58, 0.837, 0.478, 0.172, 5],
  flying: [1.13, 0.518, 0.581, 0.104, 6],
  agama: [1.496, 0.68, 0.641, 0.079, 7],
  bearded: [1.738, 0.65, 0.685, 0.062, 8],
  ringgecko: [1.261, 0.744, 0.613, 0.091, 9],
  mamushi: [2.582, 0.723, 0.497, 0.151, 10],
  iguana: [1.652, 0.65, 0.571, 0.096, 11],
  house: [0.842, 0.574, 0.536, 0.122, 12],
  grasslizard: [0.944, 0.513, 0.487, 0.168, 13],
  easternbox: [2.948, 0.47, 0.534, 0.142, 14],
}
const skin = `
  if(kind==1.){
    float chin=(1.-smoothstep(.694,.908,place.y))*smoothstep(.122,.21,place.z);
    float head=smoothstep(.745,.948,place.y)*smoothstep(.116,.219,place.z);
    pigment=mix(pigment,vec3(.973,.852,.688)*(lightness+.014),.47);
    pigment*=1.+.147*chin-.51*head*smoothstep(.24,.54,lightness);
    relief*=1.+.314*chin;
  } else if(kind==2.){
    // Blue-green interrupted bars over a field of green casque scales.
    vec3 q=place;
    float fold=sin(q.x*57.+q.z*4.-q.y*2.+.57*sin(q.y*32.+q.x*22.));
    float bands=smoothstep(.31,.746,fold+.29*fleck);
    float flank=smoothstep(.052,.126,q.x)*smoothstep(.653,.755,q.y);
    float tip=1.-smoothstep(.031,.084,q.x);
    float spotted=smoothstep(.128,.247,pigment.r-pigment.g);
    vec3 green=mix(vec3(.171,.864,.429),vec3(.247,.685,.052),spotted);
    float dust=smoothstep(.426,.583,lightness+.113*fleck)*.673;
    vec3 olive=mix(green*(.056+lightness*1.41),vec3(.686,.673,.136),dust);
    olive=mix(olive,vec3(.76,.803,.116)*(.133+lightness*1.27),flank*bands);
    float eye=(1.-smoothstep(.13,.197,abs(q.y-.773)))*tip;
    pigment=mix(pigment*.22,olive,.82);
    pigment+=vec3(.009,.026,.004)*fleck;
    float line=smoothstep(.58,.713,sin(q.y*77.+.4*sin(q.x*91.)));
    pigment*=1.-line*.197*eye;
  } else if(kind==3.){
    float shell=(1.-smoothstep(.164,.282,place.z))*smoothstep(.284,.691,place.y);
    pigment=pow(max(pigment,vec3(.00001)),vec3(.82))*vec3(1.,.959,.912)+.009;
    pigment=mix(pigment,vec3(1.,.926,.846)*(.051+dot(pigment,vec3(.24,.46,.113))),shell*.647);
    float lamella=sin(218.*place.y+sin(62.*place.z)*.58+fleck*.188)*.5+.5;
    pigment*=1.-.161*lamella*shell;
    raised=mix(raised,lamella*.793+.12*cell.a,shell);
    relief*=1.-.67*shell;
    coat+=.068*shell;
  } else if(kind==4.){
    float spot=smoothstep(.071,.274,pigment.r-pigment.g);
    float eye=smoothstep(.337,.396,place.z)*smoothstep(.557,.719,place.y);
    float pale=smoothstep(.116,.416,lightness);
    vec3 slate=vec3(.124,.229,.278)*(.237+lightness*.888)+.038*cell.r;
    vec3 rust=vec3(.832,.13,.04)*(.235+.771*lightness);
    pigment=mix(mix(slate,rust,spot),pigment*(1.-.48*pale),eye*(1.-pale));
    
    float jaw=.627-.91*(place.z-.44)-.318*(place.x+.067)-.021*sin((place.z-.46)*57.);
    float lip=(1.-smoothstep(.004,.019,abs(place.y-jaw)))*smoothstep(.398,.427,place.z);
    pigment*=1.-.674*lip;
    raised+=.336*max(0.,cell.b-.677);
  } else if(kind==5.){
    float hood=smoothstep(.285,.637,place.y)*(1.-smoothstep(.887,.962,place.y));
    float breast=smoothstep(.142,.33,pigment.r-pigment.b+.051);
    breast=max(breast,smoothstep(.049,.139,lightness))*smoothstep(.13,.239,place.y);
    float band=smoothstep(.654,.691,place.y)*(1.-smoothstep(.806,.849,place.y));
    float rim=1.-smoothstep(.016,.203,abs(place.x));
    float stripes=.5+.5*cos(276.*place.y+1.91*place.x*place.x);
    pigment=mix(vec3(.083,.068,.053)+lightness*vec3(.972,.913,.861),
      vec3(.38,.281,.165)*(.733+lightness),breast);
    pigment+=vec3(.016,.014,.011)*hood;
    float markings=sin(26.*place.x+sin(25.*place.y)*1.41)+.43*sin(92.*place.y+place.x*81.);
    pigment*=1.-.63*band-.151*hood*smoothstep(-.09,.665,markings+.766*fleck);
    pigment+=vec3(.074,.05,.024)*rim*hood*(1.-band);
    pigment*=1.-.32*pow(stripes,4.)*breast;
    pigment*=vec3(1.47,1.298,1.148);
    raised=mix(raised,stripes,breast*rim);
    relief*=1.-.44*breast;
  } else if(kind==6.){
    float flap=smoothstep(.18,.317,abs(place.x+.078))*(1.-smoothstep(.314,.44,place.z));
    pigment*=vec3(1.084,1.,.897);
    pigment=mix(pigment,pigment*vec3(1.036,.907,.687),flap);
    relief*=1.-.494*flap;
    float edge=(1.-smoothstep(.0,.168,place.y))*flap;
    float pleat=sin(place.z*615.+place.x*117.);
    raised+=edge*pleat*.374;
    pigment*=1.+edge*pleat*.144;
  } else if(kind==7.){
    float tail=1.-smoothstep(-.036,.14,place.z);
    float rings=.5+.5*sin(place.z*302.+2.73*sin(9.*place.x)+.31*fleck);
    pigment=mix(pigment,vec3(1.23,.997,.771)*lightness,.39);
    pigment*=1.-.327*pow(rings,3.)*tail;
    raised+=tail*rings*.52;
  } else if(kind==8.){
    float dermis=smoothstep(.483,.694,place.y);
    float beard=smoothstep(.217,.314,place.z)*(1.-smoothstep(.778,.861,place.y));
    pigment=mix(pigment,vec3(1.38,1.043,.745)*lightness+.013,dermis*.658);
    pigment*=1.-beard*.249;
    relief*=dermis;
    coat*=dermis;
  } else if(kind==9.){
    float back=smoothstep(.652,.778,place.y)*(1.-smoothstep(.301,.41,place.z));
    float nub=smoothstep(.733,.953,cell.b)*back;
    pigment*=vec3(1.,.938,.855);
    pigment+=.04*vec3(.72,.58,.41)*nub;
    raised+=nub*.39;
  } else if(kind==10.){
    float stripe=smoothstep(.271,.341,place.z)*smoothstep(.144,.169,place.x);
    pigment=mix(vec3(1.134,.838,.726)*lightness,pigment,.744);
    pigment*=1.-.16*stripe;
    raised+=.18*cell.b;
  } else if(kind==11.){
    float verdant=smoothstep(.009,.058,pigment.g-pigment.r+.016);
    pigment=mix(pigment,vec3(.648,1.237,.483)*(.054+lightness),verdant);
    float tail=(1.-smoothstep(.218,.653,place.y))*verdant;
    pigment*=1.-.43*tail*smoothstep(-.21,.35,sin(105.*place.y+19.*place.z));
    relief*=.42+.77*verdant;
  } else if(kind==12.){
    float belly=1.-smoothstep(.23,.636,place.y);
    float rim=1.-smoothstep(-.43,-.17,place.z);
    pigment=mix(pigment*.895,vec3(1.116,1.003,.927)*(lightness+.041),.34+.316*belly);
    raised*=1.-.353*rim;
    float pad=(1.-smoothstep(.037,.184,place.y))*smoothstep(.12,.22,abs(place.x));
    float slat=sin(place.x*372.+place.z*519.);
    pigment*=1.+pad*(.416+.31*slat);
    raised+=.564*slat*pad;
  } else if(kind==13.){
    float side=smoothstep(.197,.344,place.y)*(1.-smoothstep(.44,.67,place.y));
    float mask=smoothstep(.106,.239,lightness);
    pigment*=1.+.328*side*(mask-.39);
    pigment*=vec3(1.027,1.006,.842);
    relief*=1.-.28*side;
  } else {
    float shell=(1.-smoothstep(.207,.385,place.z))*smoothstep(.194,.565,place.y);
    float rays=smoothstep(.061,.191,pigment.r-pigment.b);
    pigment*=mix(vec3(.767,.736,.62),vec3(1.272,1.11,.723),rays);
    pigment+=rays*vec3(.086,.048,.009);
    // Follow the curvature of marginal and costal scutes. Each cluster
    // of fine ochre radii originates at its own growth centre.
    float arc=atan(place.x*.975,max(.0001,place.y-.33));
    vec2 grid=vec2(arc/.899,(place.z+.07)/.149);
    float lane=floor(grid.x+.5);
    grid.y+=.411*abs(lane);
    vec2 panel=fract(grid+.5)-.5;
    float dist=length(panel);
    float phase=atan(panel.y,panel.x+.00001)*5.+lane*.93+floor(grid.y+.5)*.81;
    float stroke=abs(sin(phase+.091*sin(dist*9.)+.231*fleck));
    float ray=(1.-smoothstep(.071,.347,stroke))*smoothstep(.034,.12,dist)*
      (1.-smoothstep(.349,.644,dist))*smoothstep(.397,.613,place.y);
    float lightRay=ray*(.493+.844*fleck+.273*sin(17.37*phase))*(1.-smoothstep(.168,.273,place.z));
    pigment=mix(pigment,vec3(.761,.371,.095),lightRay*.284);
    raised+=lightRay*.117;
    float ridge=sin(179.*place.y+.33*sin(131.*place.z)+.192*fleck);
    pigment*=1.-.071*ridge*shell;
    raised+=.247*shell*ridge;
    coat+=.097*shell;
  }
`

// A cross-section of the giant tortoise has a continuous dome. Keep the
// growth lines in the scan, blend the steeper peaks toward that envelope.
function dome(q) {
  const edge = ((q.x - 0.006) / 0.237) ** 2 + ((q.z + 0.034) / 0.327) ** 2
  const crest = 0.387 + 0.607 * Math.sqrt(Math.max(0, 1 - edge))
  const w = ramp(0.423, 0.693, q.y) * ramp(1.087, 0.719, edge) * ramp(0.247, 0.185, q.z)
  q.y += (crest - q.y) * w * 0.622
}
// The tapering end of the snake should rest on the substrate. Link it to
// the weight-bearing middle section with a continuous fall in centre height.
function taper(q) {
  const weight = ramp(-0.012, -0.507, q.z)
  q.y -= weight * 0.032 * ramp(0.125, 0.056, q.y)
}
export function scaleSkin(name, m, frame) {
  const mat = m.material,
    kind = mat.name
  if (name === 'house' || name === 'flying' || name === 'tokay') mat.normalScale.multiplyScalar(0.377)
  if (name === 'chameleon' && !kind.endsWith('Default')) return
  if (name === 'tortoise' && kind === 'lambert2') shape(m, frame, dome)
  if (name === 'cobra' && kind === 'Skin')
    shape(
      m,
      frame,
      (q) => {
        taper(q)
        // Arc-length bending around a vertical axis keeps the body on the
        // ground, with the hood fixed on its original pivot.
        if (q.z * frame.span.z < 0.378) [q.x, q.z] = cobraBend(q.x, q.z, frame.span)
      },
      true,
    )
  if (
    ['eyes', 'Eyes', 'blinn1'].includes(kind) ||
    ((name === 'house' || name === 'flying') && kind === 'material')
  ) {
    mat.roughness = 0.214
    mat.metalness = 0.027
    if (name === 'flying' || name === 'house')
      finishSkin(mat, frame, [0.236, 0.118, 0.217, 0.527], 0, '', 'gecko-iris')
    if (name === 'tortoise') mat.color.setHex(0x17130e)
    return
  }
  if (kind === 'claw') {
    mat.roughness = 0.39
    return
  }
  const profile = reptiles[name]
  finishSkin(mat, frame, profile, profile[4], skin, 'scales')
}

const eyes = {
  komodo: [
    13.9,
    0x674225,
    [0.636, 0.642],
    0x483327,
    [
      [-0.345, 0.952, 0.245],
      [-0.673, 0.164, 0.726],
    ],
    [
      [-0.312, 0.95, 0.221],
      [0.887, 0.177, -0.423],
    ],
  ],
  chameleon: [
    2.327,
    0xd3a63b,
    [0.646, 0.646],
    0x544721,
    [
      [-0.021, 0.781, 0.157],
      [-0.727, 0.014, -0.687],
    ],
    [
      [0.011, 0.781, 0.282],
      [-0.293, 0.015, 0.956],
    ],
  ],
  tortoise: [
    18.5,
    0x3c271c,
    [0.641, 0.647],
    0x2d251c,
    [
      [-0.041, 0.869, 0.359],
      [-0.906, 0.091, 0.413],
    ],
    [
      [0.028, 0.867, 0.36],
      [0.897, 0.112, 0.43],
    ],
  ],
  tokay: [
    5.984,
    0xe3aa45,
    [0.133, 0.74],
    0x442f1c,
    [
      [-0.176, 0.818, 0.437],
      [-0.96, 0.14, 0.25],
    ],
    [
      [0.049, 0.795, 0.43],
      [0.933, 0.133, 0.323],
    ],
  ],
  cobra: [
    4.178,
    0x765030,
    [0.723, 0.726],
    0x322719,
    [
      [-0.119, 0.979, 0.48],
      [-0.955, 0.118, 0.275],
    ],
    [
      [0.117, 0.979, 0.48],
      [0.94, 0.118, 0.286],
    ],
  ],
  agama: [
    2.088,
    0x7f5e34,
    [0.626, 0.634],
    0x4c3b28,
    [
      [-0.272, 0.888, 0.441],
      [-0.949, 0.206, 0.23],
    ],
    [
      [-0.166, 0.925, 0.444],
      [0.928, 0.101, 0.329],
    ],
  ],
  bearded: [
    4.412,
    0xe0993a,
    [0.58, 0.583],
    0x4e3019,
    [
      [-0.166, 0.937, 0.348],
      [-0.922, 0.212, 0.337],
    ],
    [
      [-0.096, 0.943, 0.352],
      [0.927, 0.238, 0.289],
    ],
  ],
  ringgecko: [
    2.427,
    0xa37e47,
    [0.114, 0.74],
    0x51371e,
    [
      [-0.022, 0.512, 0.429],
      [-0.846, 0.403, 0.35],
    ],
    [
      [0.219, 0.519, 0.422],
      [0.807, 0.429, 0.353],
    ],
  ],
  mamushi: [
    1.631,
    0x8e5732,
    [0.129, 0.698],
    0x421f0e,
    [
      [0.184, 0.858, 0.377],
      [-0.896, 0.336, 0.282],
    ],
    [
      [0.264, 0.865, 0.38],
      [0.91, 0.307, 0.277],
    ],
  ],
  iguana: [
    3.74,
    0xa17437,
    [0.55, 0.55],
    0x454625,
    [
      [0.086, 0.987, 0.368],
      [-0.913, 0.149, 0.38],
    ],
    [
      [0.253, 0.973, 0.386],
      [0.949, 0.194, 0.252],
    ],
  ],
  grasslizard: [
    1.24,
    0x724926,
    [0.674, 0.694],
    0x3e2012,
    [
      [-0.349, 0.698, 0.439],
      [-0.926, 0.263, 0.242],
    ],
    [
      [-0.262, 0.73, 0.449],
      [0.948, 0.191, 0.249],
    ],
  ],
  easternbox: [
    3.224,
    0x806130,
    [0.586, 0.621],
    0x241e12,
    [
      [-0.091, 0.516, 0.441],
      [-0.744, 0.325, 0.584],
    ],
    [
      [0.055, 0.524, 0.439],
      [0.685, 0.231, 0.691],
    ],
  ],
}

export function reptileForms(rig) {
  const id = rig.name
  if (!eyes[id]) return
  const { at, eye, color, random, line, curve, finish } = forms(rig)
  const [radius, tint, pupil, rim, ...pair] = eyes[id]
  for (const [p, n] of pair) eye(p, n, radius, tint, pupil, rim)
  if (id === 'chameleon') {
    // Two opposed bundles of toes clasp each twig. The claws turn back
    // under the wood, leaving the saddle between the toes open.
    for (const [x, y, z, side] of [
      [0.168, 0.624, 0.25, 1],
      [0.153, 0.625, 0.192, -1],
      [0.209, 0.621, 0.205, 1],
      [0.204, 0.624, 0.163, -1],
      [0.168, 0.626, 0.051, -1],
      [0.182, 0.63, 0.084, 1],
      [0.113, 0.636, 0.051, -1],
      [0.128, 0.639, 0.106, 1],
    ]) {
      const base = at(x, y, z)
      const n = (x > 0.17 ? side > 0 : side < 0) ? 3 : 2
      for (let j = 0; j < n; j++) {
        const s = (j - (n - 1) / 2) * 1.61
        const tip = base.clone().add(v(s * 0.9, -4.21, -2.36 * side))
        curve(
          0x556020,
          [base.clone().add(v(s * 0.71, 2.1, 0)), base.clone().add(v(s, -2.85, 0.012 * side)), tip],
          1.29,
          0.68,
          8,
          7,
        )
        line(0x372b16, tip, tip.clone().add(v(-0.28, 0.779, -1.62 * side)), 0.53, 0.036)
      }
    }
  } else if (id === 'bearded') {
    // Stagger the short scale rows around the jaw, then grow longer and
    // more backward-pointing scales under and behind the auditory opening.
    for (const s of [-1, 1])
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 22; i++) {
          const u = (i + random()) / 22
          const x = -0.13 + s * (0.043 + 0.031 * Math.sin(u * 2.33) + 0.008 * u)
          const z = 0.359 - u * 0.08
          const y = 0.82 - row * 0.026 - 0.061 * u + random(-0.021, 0.021)
          const p = at(x, y, z)
          const length = (1.1 + 3.1 * u) * random(0.51, 1.352)
          const tip = p.clone().add(v(s * length, -length * (0.47 + row * 0.36), -length * 0.83))
          const c = color(row === 2 ? 0x533d28 : 0x9c7d52).multiplyScalar(random(0.62, 1.08))
          line(c, p.clone().add(v(-s * 2.23, 1.024, 0)), tip, 1.42, 0.077, 0.136, 7)
        }
  }
  finish(id === 'tokay' ? 'head002_07' : null)
}
