import * as T from './three.module.min.js'
import { ramp } from './mini-joints.js'
import { finishSkin, amend, shape } from './mini-surface.js'
import { pile } from './mini-setae.js'

// Relief type, wetness and gloss differ between the sclerites and the wings.
export const insects = {
  monarch: [0.154, 0.218, 0.622, 0.064, 1],
  mantis: [0.303, 0.337, 0.543, 0.15, 2],
  dragonfly: [0.116, 0.337, 0.454, 0.102, 3],
  bee: [0.141, 0.288, 0.52, 0.153, 4],
  beetle: [0.349, 0.361, 0.418, 0.234, 5],
  ladybug: [0.057, 0.162, 0.325, 0.095, 6],
  spider: [0.815, 0.329, 0.762, 0.049, 7],
  scorpion: [0.921, 0.667, 0.334, 0.378, 8],
  roach: [0.419, 0.387, 0.52, 0.157, 9],
  tryp: [0.301, 0.312, 0.369, 0.23, 10],
  cicada: [0.343, 0.297, 0.442, 0.15, 11],
  saw: [0.428, 0.353, 0.365, 0.216, 12],
  centipede: [0.588, 0.427, 0.431, 0.223, 13],
  locust: [0.341, 0.342, 0.557, 0.123, 14],
  stick: [0.453, 0.505, 0.726, 0.046, 15],
  rhyothemis: [0.249, 0.217, 0.437, 0.243, 16],
  joro: [0.191, 0.349, 0.419, 0.158, 17],
  giantswallow: [0.325, 0.264, 0.65, 0.076, 18],
  giantwasp: [0.251, 0.408, 0.442, 0.183, 19],
  chafer: [0.247, 0.307, 0.309, 0.397, 20],
}

const winged = `
  if(kind==1.){
    float wing=smoothstep(.143,.35,place.y);
    float field=smoothstep(.026,.239,pigment.r-pigment.g);
    pigment*=mix(vec3(.738,.737,.791),vec3(1.,.992,.475),field);
    float ridge=sin(854.*place.y+sin(581.*place.x)+sin(place.z*41.));
    float glow=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.8);
    pigment+=vec3(.096,.048,.01)*glow*wing;
    pigment*=1.+ridge*wing*field*.073*visible;
    relief*=1.-wing*.51;
  } else if(kind==2.){
    // Separate the triangular face and the spined forelegs from the leaf.
    float eye=smoothstep(.692,.715,place.y)*smoothstep(.042,.063,abs(place.x+.037))*
      (1.-smoothstep(.052,.073,abs(place.z)))*(1.-smoothstep(.796,.812,place.y));
    float scale=smoothstep(.031,.134,pigment.g-pigment.r);
    float front=smoothstep(.096,.184,place.z)*smoothstep(.253,.326,place.y);
    vec3 leaf=mix(vec3(.626,1.16,.27),vec3(.783,1.173,.358),scale);
    pigment=mix(lightness*leaf+vec3(.039,.062,.007),pigment,.23);
    pigment+=vec3(.112,.182,.036)*front;
    float band=1.-smoothstep(.006,.041,abs(place.x+.043));
    pigment+=vec3(.022,.025,.009)*band;
    pigment+=vec3(.063,.075,.011)*eye;
    float pupil=smoothstep(.922,.981,dot(normal,normalize(vViewPosition)));
    pigment*=1.-.922*eye*pupil;
    coat+=eye*.176;
  } else if(kind==3.){
    float thorax=smoothstep(.205,.321,place.z);
    float blue=smoothstep(.023,.126,pigment.g-pigment.r);
    float gloss=smoothstep(.427,.448,place.z)*smoothstep(.395,.49,place.y);
    pigment=mix(pigment,vec3(.022,.862,1.513)*lightness,blue*.851);
    pigment=mix(pigment,pigment*vec3(.422,.519,.821)+vec3(.005,.011,.036),.79*(1.-thorax)*(1.-blue));
    pigment*=1.-.393*gloss;
    coat+=.232*gloss;
  } else if(kind==4.){
    float gold=smoothstep(.021,.123,pigment.r-pigment.b);
    pigment*=mix(vec3(.659,.518,.436),vec3(1.13,.862,.546),gold);
    coat*=1.-.736*gold;
    pigment+=vec3(.013,.007,.002)*gold;
  } else if(kind==11.){
    float wing=smoothstep(.084,.127,abs(place.x-.016));
    pigment=mix(pigment*vec3(.832,.821,.765),pigment*vec3(1.074,.943,.812),wing);
    float slope=1.-abs(dot(normal,normalize(vViewPosition)));
    pigment+=wing*vec3(.043,.024,.009)*slope;
    coat+=wing*.068;
    relief*=1.-.644*wing;
  } else if(kind==14.){
    float shell=(1.-smoothstep(-.093,.203,place.z))*smoothstep(.214,.55,place.y);
    float dapple=smoothstep(.122,.266,lightness);
    pigment=mix(pigment*vec3(.89,.926,.737),vec3(1.32,1.032,.676)*lightness,.39);
    pigment*=1.+shell*(dapple-.44)*.447;
    coat*=1.-shell*.41;
  } else if(kind==16.){
    float wing=smoothstep(.036,.122,abs(place.x));
    float incidence=abs(dot(normal,normalize(vViewPosition)));
    float root=(1.-smoothstep(.047,.422,abs(place.x)))*wing;
    vec3 oxide=mix(vec3(.029,.03,.116),vec3(.004,.097,.118),incidence);
    pigment=mix(pigment,vec3(.148,.251,.63)*lightness+oxide*.217,wing*.603);
    pigment+=root*vec3(.0,.147,.168)*incidence;
    pigment*=1.+.179*wing*fleck;
    coat*=1.-.467*wing;
  } else if(kind==18.){
    float dust=smoothstep(.182,.38,pigment.r);
    float wing=smoothstep(.025,.167,abs(place.x));
    pigment=mix(pigment*vec3(.503,.466,.397),pigment*vec3(1.302,1.291,.648),dust)*1.072;
    float ray=sin(821.*place.z+7.*sin(place.x*64.71)+sin(673.*place.y));
    pigment*=1.+wing*ray*.063*visible;
    relief*=1.-.484*wing;
  } else {
    float amber=smoothstep(.131,.283,pigment.r-pigment.b);
    float stripe=smoothstep(.023,.188,-place.z);
    float wing=smoothstep(.243,.324,abs(place.x))*stripe;
    pigment=mix(pigment*vec3(.731,.707,.653),pigment*vec3(1.227,1.293,.968),amber);
    pigment+=wing*vec3(.087,.037,.005);
    relief*=1.-.731*wing;
    coat+=.115*wing;
  }
`

const armor = `
  if(kind==5.){
    float claw=smoothstep(.181,.271,place.z);
    float elytra=1.-smoothstep(-.111,-.037,place.z);
    float suture=(1.-smoothstep(.0,.008,abs(place.x-.017-.133*place.z)))*elytra;
    pigment=mix(vec3(.009,.008,.009)+pigment*vec3(.084,.087,.113),vec3(.051,.012,.008)+
      vec3(.698,.119,.084)*pow(max(lightness,.0),1.137),claw);
    pigment+=vec3(.064,.013,.008)*elytra;
    pigment*=1.-.718*suture;
    coat+=.073*claw;
  } else if(kind==6.){
    float red=smoothstep(.043,.271,pigment.r-pigment.g);
    float glass=smoothstep(.211,.526,place.y);
    float poreEdge=1.-smoothstep(.006,.079,cell.r);
    pigment*=1.-.12*red*glass*poreEdge;
    raised=1.-poreEdge;
    coat+=.065*glass;
  } else if(kind==7.){
    float knee=smoothstep(.626,.809,place.y)*smoothstep(.125,.216,abs(place.x));
    float coxa=smoothstep(.527,.891,lightness);
    vec3 orange=vec3(1.511,.436,.073)*lightness;
    pigment=mix(pigment,orange,knee*.884);
    pigment+=vec3(.013,.008,.006);
    pigment*=1.-.536*coxa;
  } else if(kind==8.){
    float claw=smoothstep(.204,.264,place.z);
    float tail=1.-smoothstep(-.446,-.269,place.z);
    vec3 horn=vec3(.008,.009,.011)+vec3(.349,.321,.401)*lightness;
    float warm=smoothstep(.106,.35,lightness);
    pigment=mix(horn,lightness*vec3(.723,.44,.187),warm*.51);
    float pits=pow(cell.b,3.);
    raised*=.681+.381*pits+.316*claw;
    coat+=claw*.112+tail*.052;
  } else if(kind==9.){

    float forward=dot(printPoint.xz,vec2(-.584,-.812));
    float face=smoothstep(-.009,.006,forward);
    float ring=smoothstep(.011,.096,pigment.r-pigment.b);
    vec3 coal=vec3(.008,.006,.005)+vec3(.138,.136,.112)*lightness;
    vec3 rust=vec3(.081,.012,.003)+lightness*vec3(.679,.196,.057);
    pigment=mix(mix(coal,rust,.36+.64*ring),coal,face);
    coat+=face*.04;
  } else if(kind==10.){
    float cover=1.-smoothstep(.026,.147,place.z);
    float carina=(1.-smoothstep(.001,.012,abs(place.x-.016)))*cover;
    pigment=mix(pigment*vec3(.513,.379,.457),vec3(.009,.005,.006)+vec3(.246,.125,.12)*lightness,.29);
    pigment*=1.-.743*carina;
    raised*=1.-.69*carina;
    coat+=cover*.119;
  } else if(kind==12.){
    float back=1.-smoothstep(-.142,-.065,place.z);
    float jaws=smoothstep(.164,.276,place.z);
    vec3 shell=vec3(.014,.007,.008)+lightness*vec3(.398,.168,.104);
    float ridge=1.-smoothstep(.003,.012,abs(place.x-.029-place.z*.014));
    pigment=mix(pigment*.384,shell,.746);
    pigment+=vec3(.086,.017,.007)*back;
    pigment*=1.-.77*ridge*back;
    pigment+=vec3(.054,.008,.004)*jaws*(1.-smoothstep(.334,.485,place.z));
    coat+=.131*jaws;
  } else if(kind==13.){
    float cephalon=smoothstep(.417,.466,place.z);
    float body=1.-smoothstep(.086,.133,abs(place.x));
    vec3 tergite=vec3(.007,.009,.008)+lightness*vec3(.133,.201,.235);
    vec3 copper=vec3(.079,.014,.006)+lightness*vec3(.832,.146,.039);
    pigment=mix(pigment*vec3(1.311,.834,.426),mix(tergite,copper,cephalon),body);
    coat*=.271+.777*body;
    relief*=1.-.524*body;
  } else if(kind==15.){
    float bark=smoothstep(.047,.126,lightness);
    pigment=mix(vec3(.046,.025,.01)+pigment*vec3(.522,.542,.418),pigment*vec3(1.127,1.05,.936),bark);
    float rib=sin(place.x*247.+sin(81.*place.z)+sin(17.*place.y));
    pigment*=1.+.12*rib;
    raised+=rib*.169;
  } else if(kind==17.){
    float legs=smoothstep(.051,.128,abs(place.x));
    float lemon=smoothstep(.045,.274,pigment.r-pigment.b);
    pigment=mix(pigment*.74,pigment*vec3(1.314,1.177,.434),lemon);
    pigment+=legs*vec3(.021,.013,.012);
    float stripe=sin(place.z*131.)*.5+.5;
    pigment*=1.-.31*(1.-legs)*stripe;
  } else {
    float shield=smoothstep(.331,.638,place.y);
    float bronze=smoothstep(.045,.132,pigment.r-pigment.g);
    float glow=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),1.79);
    pigment=mix(pigment*vec3(.862,.917,.736),lightness*vec3(1.381,.814,.352),bronze*.437);
    pigment+=glow*vec3(.026,.124,.076)*shield;
    float seam=(1.-smoothstep(.001,.009,abs(place.x+.014)))*(1.-smoothstep(.003,.096,place.z));
    pigment*=1.-.564*shield*seam;
    coat+=shield*.143;
  }
`

// Wings have an actual membrane between veins. Treat the dark pixels as
// veins and never apply the cut-out threshold intended for fur cards.
function membrane(m, bee) {
  const mat = m.material
  mat.transparent = true
  mat.opacity = 1
  mat.depthWrite = false
  mat.side = T.DoubleSide
  mat.forceSinglePass = true
  mat.roughness = bee ? 0.34 : 0.392
  mat.alphaTest = 0
  m.castShadow = false
  amend(mat, bee ? 'honey-wing' : 'damsel-wing', (s) => {
    s.uniforms.chitin = { value: bee ? new T.Vector3(0.26, 0.17, 0.091) : new T.Vector3(0.157, 0.193, 0.206) }
    s.fragmentShader =
      'uniform vec3 chitin;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      float vein=smoothstep(.089,.589,diffuseColor.a);
      diffuseColor.rgb=mix(chitin,diffuseColor.rgb*.652,vein);
      diffuseColor.a=mix(.236,.92,vein);
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float iridescence=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      outgoingLight+=vec3(.122,.216,.302)*iridescence;
      diffuseColor.a+=.124*iridescence;
      #include <opaque_fragment>
    `,
        )
  })
}
export function insectSkin(id, m, frame, rig) {
  const mat = m.material
  if (id === 'bee') {
    if (mat.name === 'fur02') {
      mat.transparent = true
      mat.depthWrite = false
      mat.alphaTest = 0.024
      mat.opacity = 0.863
      mat.roughness = 0.91
      m.castShadow = false
      return
    }
    if (mat.name === 'skrzydelka') return membrane(m, true)
    if (mat.name === 'bugEye') {
      mat.roughness = 0.265
      mat.color.setHex(0x936a52)
      mat.normalScale.multiplyScalar(0.164)
    }
  }
  if (id === 'locust')
    shape(m, frame, (q) => {
      q.y += 0.48 * q.z * ramp(0.043, 0.297, q.y)
    })
  if (id === 'beetle') mat.normalScale.multiplyScalar(0.32)
  if (id === 'dragonfly' && m.name === 'mesh_2') return membrane(m, false)
  const profile = insects[id]
  const wing = [
    'monarch',
    'mantis',
    'dragonfly',
    'bee',
    'cicada',
    'locust',
    'rhyothemis',
    'giantswallow',
    'giantwasp',
  ].includes(id)
  if (id === 'chafer') mat.metalness = 0.271
  if (id === 'scorpion') mat.metalness = 0.132
  const eye = (id === 'bee' && mat.name === 'bugEye') || (id === 'dragonfly' && m.name === 'mesh_1')
  finishSkin(
    mat,
    frame,
    eye ? [0.077, 0.415, 0.253, 0.477] : profile,
    profile[4],
    wing ? winged : armor,
    wing ? 'wing' : 'armor',
  )
  pile(id, rig, m, frame)
}
