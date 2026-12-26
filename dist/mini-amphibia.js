import { v } from './space.js'
import { forms } from './mini-forms.js'

// Cell pitch, relief depth, surface roughness, wet specularity, skin variant.
export const amphibians = {
  poison: [0.379, 0.394, 0.508, 0.215, 1],
  tigerfrog: [0.326, 0.29, 0.403, 0.292, 2],
  golden: [0.343, 0.273, 0.51, 0.201, 3],
  whites: [0.53, 0.39, 0.453, 0.237, 4],
  fowler: [0.69, 0.506, 0.568, 0.125, 5],
  mint: [0.442, 0.38, 0.395, 0.21, 6],
  japanesetree: [0.333, 0.34, 0.464, 0.207, 7],
  firebelly: [0.431, 0.58, 0.481, 0.244, 8],
}

export const amphibianSkin = `
  if(kind==1.){
    float gold=smoothstep(.02,.153,pigment.r-pigment.b);
    vec3 safety=mix(vec3(.006,.007,.004),vec3(.237,.261,.017),gold);
    float limbs=smoothstep(.133,.274,abs(place.x))*(1.-smoothstep(.312,.694,place.y));
    pigment=mix(pigment*.941+safety*.369,pigment*vec3(.171,.21,.33)+vec3(.006,.009,.007),limbs);
    pigment+=vec3(.08,.063,.001)*gold;
  } else if(kind==2.){
    float back=smoothstep(.004,.039,pigment.g-pigment.r);
    float side=smoothstep(.004,.045,pigment.r-pigment.b)*(1.-back);
    float along=place.x-place.z;
    float bars=sin(along*61.+place.y*1.96+1.37*sin(place.y*6.37+along*23.));
    float edge=smoothstep(-.19,.25,bars);
    vec3 stripe=mix(vec3(.059,.017,.024),vec3(.92,.304,.019),edge);
    pigment=mix(pigment*vec3(.66,1.1,.64),vec3(.19,1.22,.58)*lightness+vec3(.005,.041,.002),back);
    pigment=mix(pigment,stripe*(.42+2.6*lightness),side*.94);
  } else if(kind==3.){
    float gold=smoothstep(.034,.32,pigment.r-pigment.b);
    pigment*=mix(vec3(.66,.62,.56),vec3(1.196,1.52,.724),gold);
    pigment+=vec3(.027,.018,.001)*gold;
  } else if(kind==4.){
    float tint=sin(place.z*17.+3.1*place.x+sin(52.*place.y)*.065)+sin(place.x*9.+place.z*8.);
    vec3 moss=vec3(.492,1.208,.38)+vec3(.093,.101,-.035)*tint;
    float milk=smoothstep(.217,.576,lightness);
    pigment=mix(moss*(lightness+.032)+vec3(.011,.013,.003),vec3(.917,.951,.776)*lightness,milk);
    float throat=(1.-smoothstep(.024,.218,place.y))*smoothstep(.328,.476,place.z);
    pigment=mix(pigment,vec3(.83,.713,.45)*(.112+lightness),throat);
  } else if(kind==5.){
    // Warts keep a drier crest. A broken, pale vertebral line separates the dorsal spots.
    float back=smoothstep(.48,.82,place.y);
    float pale=(1.-smoothstep(.004,.017,abs(place.x-.021+.005*sin(35.*place.z))))*back;
    pigment=pigment*vec3(1.1,1.045,.955)+vec3(.011,.013,.008);
    pigment+=vec3(.127,.119,.067)*pale;
    raised+=pow(max(0.,cell.b),6.)*back*.43;
    relief*=.62+.54*back;
  } else if(kind==6.){
    float sky=smoothstep(.021,.116,lightness);
    pigment=pow(max(pigment,vec3(.0001)),vec3(.90))*vec3(1.04,1.14,.873);
    pigment+=vec3(.044,.075,.031)*sky;
    pigment+=.084*vec3(.722,.93,.792)*smoothstep(.174,.333,place.y)*(1.-sky);
  } else if(kind==7.) {
    float dorsal=smoothstep(.014,.092,pigment.r-pigment.b)*smoothstep(.3,.74,place.y);
    float side=1.-smoothstep(.025,.186,lightness);
    pigment=mix(pigment*vec3(.862,.761,.673),pigment*vec3(.49,.78,.51),dorsal);
    pigment*=1.-.39*side;
  } else {
    float belly=smoothstep(.034,.216,pigment.r-pigment.g);
    pigment=mix(pigment*vec3(.862,.834,.94)+vec3(.009,.011,.013),pigment*vec3(1.13,.53,.58),belly);
    raised*=1.24;
  }
`

// A separate curved cornea covers each printed eye. Offsets refer to
// the intact skin surface. The two sides of an asymmetric scan differ.
const eyes = {
  poison: [
    2.73,
    0x353321,
    [0.777, 0.78],
    0x1d1b0c,
    [
      [-0.168, 0.856, 0.249],
      [-0.96, 0.14, 0.245],
    ],
    [
      [0.146, 0.853, 0.279],
      [0.899, 0.195, 0.38],
    ],
  ],
  tigerfrog: [
    2.574,
    0xcac89d,
    [0.107, 0.712],
    0x396a34,
    [
      [0.213, 0.547, -0.337],
      [-0.217, 0.226, -0.937],
    ],
    [
      [0.429, 0.468, -0.112],
      [0.975, 0.268, 0.169],
    ],
  ],
  golden: [
    2.385,
    0x999237,
    [0.738, 0.417],
    0x39320d,
    [
      [-0.052, 0.876, 0.405],
      [-0.817, 0.159, 0.581],
    ],
    [
      [0.311, 0.834, 0.344],
      [0.95, 0.083, 0.32],
    ],
  ],
  whites: [
    5.379,
    0xb5ab7d,
    [0.741, 0.397],
    0x36592d,
    [
      [-0.214, 0.507, 0.403],
      [-0.813, 0.165, 0.594],
    ],
    [
      [0.128, 0.523, 0.415],
      [0.766, 0.164, 0.62],
    ],
  ],
  fowler: [
    4.02,
    0xae9152,
    [0.723, 0.398],
    0x453526,
    [
      [-0.12, 0.898, 0.317],
      [-0.797, 0.169, 0.589],
    ],
    [
      [0.18, 0.889, 0.339],
      [0.873, 0.186, 0.449],
    ],
  ],
  mint: [
    3.13,
    0x303426,
    [0.748, 0.78],
    0x526653,
    [
      [-0.12, 0.888, 0.241],
      [-0.926, 0.148, 0.352],
    ],
    [
      [0.135, 0.911, 0.252],
      [0.922, 0.183, 0.35],
    ],
  ],
  firebelly: [
    1.271,
    0x705429,
    [0.678, 0.512],
    0x23170e,
    [
      [0.047, 0.793, 0.444],
      [-0.893, 0.371, 0.211],
    ],
    [
      [0.246, 0.815, 0.447],
      [0.823, 0.453, 0.184],
    ],
  ],
  japanesetree: [
    1.738,
    0x6a4621,
    [0.646, 0.527],
    0x3c2a15,
    [
      [-0.095, 0.826, 0.41],
      [-0.838, 0.26, 0.467],
    ],
    [
      [0.147, 0.833, 0.413],
      [0.84, 0.216, 0.44],
    ],
  ],
}
export function frogForms(rig) {
  const id = rig.name
  const { at, eye, curve, bulb, finish, color } = forms(rig)
  if (eyes[id]) {
    const [r, tint, mask, edge, ...pair] = eyes[id]
    for (const [p, n] of pair) eye(p, n, r, tint, mask, edge)
  }
  // Recover the missing forearm and spread the four manual digits around
  // a soft palm. Ends are flattened at the leaf. The wrist follows its elbow.
  function hand(side, point, r, from, skin, skin2, tips) {
    const p = at(...point)
    if (from) {
      const elbow = at(...from)
      bulb(0x261712, elbow, 2.164 * r, 2.064 * r, 2.27 * r)
      const mid = p
        .clone()
        .lerp(elbow, 0.51)
        .add(v(side * r * 0.85, 0, 0.54 * r))

      const joint = (t) =>
        color(0x251408)
          .lerp(color(skin), Math.min(1, Math.max(0, (t - 0.09) * 6)))
          .lerp(color(0x301e12), Math.exp(-((t - 0.615) ** 2) * 312) * 0.991)
          .lerp(color(skin2), Math.min(1, Math.max(0, (t - 0.79) * 5)))
      curve(joint, [elbow, mid, p], 2.163 * r, 1.22 * r, 31, 16)
    }
    bulb(skin2, p, 1.88 * r, 1.13 * r, 2.42 * r)
    for (let i = 0; i < 4; i++) {
      const u = [-0.86, -0.241, 0.196, 0.884][i]
      const len = [5.65, 7.77, 8.52, 6.53][i] * r
      const end = v(p.x + side * Math.sin(u + 0.154) * len, 0.43 * r, p.z + Math.cos(u + 0.154) * len)
      const bend = p
        .clone()
        .lerp(end, 0.35)
        .add(v(0, 0.29 * r, 0.17 * r))
      const knuckle = p.clone().lerp(end, 0.71)
      knuckle.y = 0.602 * r
      curve(skin2, [p, bend, knuckle, end], 0.69 * r, 0.41 * r, 10, 9)
      bulb(tips, end, 0.708 * r, 0.438 * r, 0.826 * r)
      bulb(skin2, knuckle, 0.552 * r, 0.482 * r, 0.513 * r)
    }
  }
  if (id === 'golden') {
    hand(-1, [-0.266, 0.057, 0.179], 0.989, [-0.28, 0.537, 0.005], 0xc48e13, 0xaa7114, 0x66411a)
    hand(1, [0.354, 0.063, 0.21], 0.998, [0.377, 0.415, -0.036], 0xcb9013, 0xaa7114, 0x66411a)
  } else if (id === 'japanesetree') {
    // Rounded terminal discs on the intact distal phalanges. The leg
    // positions are asymmetric, so these points are sampled independently.
    for (const [x, y, z] of [
      [-0.132, 0.015, 0.111],
      [-0.033, 0.016, 0.173],
      [0.217, 0.018, 0.204],
      [0.311, 0.026, 0.13],
      [0.486, 0.025, -0.37],
      [0.416, 0.052, -0.332],
      [-0.437, 0.045, -0.341],
      [-0.484, 0.053, -0.381],
    ]) {
      const p = at(x, y, z)
      bulb(0xa77860, p, 0.694, 0.367, 0.813)
      p.y -= 0.162
      bulb(0x986842, p, 0.731, 0.227, 0.841)
    }
  } else if (id === 'poison') {
    hand(-1, [-0.208, 0.035, 0.192], 0.933, null, 0x232524, 0x282820, 0x44402b)
    hand(1, [0.227, 0.038, 0.286], 0.925, null, 0x232524, 0x2d3025, 0x49442b)
  }
  finish()
}
