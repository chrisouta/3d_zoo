// Field controls describe tissue, not the tank lighting. Lengths refer to
// the measured animal. Positions along the midline run from tail to snout.
const coat = (surface, pattern, grain, strength, height, shine, roughness = 0.49, transmission = 0) => ({
  surface,
  pattern,
  grain,
  strength,
  height,
  shine,
  roughness,
  transmission,
})
// Scale count, relief, lateral-line height, nacre and fin translucency.
const fish = (pattern, grain, strength, height, shine, transmission = 0.18) =>
  coat('scale', pattern, grain, strength, height, shine, 0.442, transmission)
// The five gill slits follow the measured height and pitch of the shoulder.
const shark = (pattern, gill, level, halfHeight, grain) =>
  coat('shark', pattern, gill, level, halfHeight, grain, 0.538)
const whale = (pattern, vent, crest, pore, sheen) => coat('whale', pattern, vent, crest, pore, sheen, 0.399)
const shell = (pattern, center, slope, grain, roughness = 0.52) =>
  coat('shell', pattern, center, slope, grain, 0.16, roughness)
const soft = (pattern, grain, spots, red, shine) => coat('soft', pattern, grain, spots, red, shine, 0.411)
const ray = (pattern, grain, freckle, shine) => coat('ray', pattern, grain, freckle, 0.5, shine, 0.416)
export const tissues = {
  reefshark: shark(1, 0.264, 0.431, 0.057, 107),
  seahorse: shell(1, 0.05, 0.22, 67),
  tang: fish(1, 79, 0.71, 0.582, 0.34, 0.34),
  clown: fish(2, 56, 0.61, 0.596, 0.22, 0.33),
  turtle: shell(2, -0.038, 0.68, 39),
  butterflyfish: fish(3, 56, 0.95, 0.583, 0.39, 0.45),
  lunulata: fish(4, 67, 0.46, 0.463, 0.18, 0.27),
  flatback: shell(3, -0.033, 0.58, 47),
  manta: ray(1, 113, 0.12, 0.32),
  limulus: shell(4, -0.23, 0.57, 33, 0.437),
  leatherback: shell(5, -0.043, 0.741, 54, 0.425),
  blacktip: shark(2, 0.287, 0.337, 0.069, 127),
  dugong: whale(1, 0.451, 0.676, 0.048, 0.29),
  kemp: shell(6, -0.012, 0.62, 41, 0.397),
  moray: soft(1, 143, 0.41, 0.19, 0.33),
  bigsquid: soft(2, 63, 0.73, 0.68, 0.57),
  grouper: fish(5, 87, 0.66, 0.651, 0.25, 0.13),
  saddle: soft(3, 78, 0.32, 0.18, 0.29),
  greatwhite: shark(3, 0.224, 0.403, 0.109, 182),
  dolphin: whale(2, 0.283, 0.571, 0.021, 0.527),
  whaleshark: shark(4, 0.296, 0.456, 0.063, 153),
  orca: whale(3, 0.316, 0.569, 0.024, 0.529),
  bluewhale: whale(4, 0.271, 0.964, 0.021, 0.43),
  rightwhale: whale(5, 0.275, 0.873, 0.023, 0.47),
  narwhal: whale(6, 0.126, 0.747, 0.017, 0.511),
  greathead: shark(5, 0.299, 0.207, 0.062, 117),
  porpoise: whale(7, 0.327, 0.664, 0.016, 0.41),
  mako: shark(6, 0.256, 0.406, 0.079, 143),
  kingcrab: shell(7, 0.249, 0.21, 61, 0.487),
  tigershark: shark(7, 0.319, 0.441, 0.047, 135),
  humpback: whale(8, 0.256, 0.802, 0.021, 0.436),
  skipjack: fish(6, 119, 0.49, 0.539, 0.76, 0.14),
  remora: fish(7, 104, 0.52, 0.612, 0.33, 0.31),
  bluefin: fish(8, 151, 0.47, 0.516, 0.74, 0.147),
  gar: fish(9, 86, 0.95, 0.538, 0.52, 0.49),
  pumpkinseed: fish(10, 58, 0.81, 0.56, 0.47, 0.48),
  striper: fish(11, 83, 0.7, 0.531, 0.48, 0.41),
  painted: shell(8, -0.012, 0.715, 51, 0.449),
  bass: fish(12, 75, 0.652, 0.512, 0.41, 0.37),
  bluegill: fish(13, 59, 0.92, 0.514, 0.49, 0.56),
  eel: soft(4, 163, 0.25, 0.16, 0.443),
  neon: fish(14, 47, 0.65, 0.617, 0.695, 0.564),
  sturgeon: fish(15, 26, 0.17, 0.48, 0.336, 0.146),
  koi: fish(16, 54, 0.571, 0.551, 0.39, 0.332),
  piranha: fish(17, 89, 0.79, 0.558, 0.634, 0.24),
  amurcat: soft(5, 111, 0.25, 0.16, 0.413),
  masu: fish(18, 121, 0.616, 0.473, 0.477, 0.183),
  ayu: fish(19, 125, 0.651, 0.496, 0.581, 0.28),
  goldfish: fish(20, 41, 0.774, 0.525, 0.46, 0.47),
  palechub: fish(21, 83, 0.609, 0.512, 0.474, 0.265),
  loach: soft(6, 137, 0.325, 0.28, 0.339),
  swordtail: fish(22, 86, 0.68, 0.551, 0.48, 0.287),
  rosefish: fish(23, 47, 0.685, 0.562, 0.521, 0.38),
  crayfish: shell(9, 0.08, 0.431, 56, 0.411),
  knifejaw: fish(24, 78, 0.675, 0.57, 0.509, 0.232),
  aster: shell(10, 0.5, 0.5, 55, 0.63),
  jplobster: shell(11, 0.132, 0.57, 62, 0.435),
  eagleray: ray(2, 142, 0.17, 0.512),
  balloon: soft(7, 81, 0.33, 0.22, 0.352),
  cuttle: soft(8, 69, 0.81, 0.546, 0.612),
  clam: shell(12, 0.5, 0.5, 47, 0.432),
  goblin: shark(8, 0.257, 0.41, 0.046, 109),
  basking: shark(9, 0.25, 0.394, 0.156, 123),
  saury: fish(25, 106, 0.67, 0.615, 0.674, 0.244),
  stingray: ray(3, 93, 0.307, 0.234),
  octopus: soft(9, 48, 0.636, 0.614, 0.351),
  dory: fish(26, 86, 0.486, 0.499, 0.47, 0.19),
  monkfish: soft(10, 71, 0.52, 0.34, 0.28),
}

export const tissueDeclarations = `
  varying vec3 reefSite;
  uniform vec4 bodyField,skinParams;
  uniform float materialVeil,mantleSurface;
  float grainAt(vec2 c){
    vec3 n=fract(vec3(c.xyx)*vec3(.11369,.13787,.12823));
    n+=dot(n,n.yzx+19.19);
    return fract((n.x+n.y)*n.z);
  }
  float patches(vec2 st){
    vec2 i=floor(st), u=fract(st);
    u=u*u*(3.-2.*u);
    return mix(mix(grainAt(i),grainAt(i+vec2(1.,0.)),u.x),
               mix(grainAt(i+vec2(0.,1.)),grainAt(i+vec2(1.)),u.x),u.y);
  }
  float stroke(float x,float w){
    return 1.-smoothstep(w*.27,w,abs(x));
  }
  float interval(float a,float b,float w,float v){
    return smoothstep(a-w,a,v)*(1.-smoothstep(b,b+w,v));
  }
  float irisBand(vec2 p,vec2 size){return length(p/size);}
`

export const baseTissue = `
  float tissueHeight=0.,nacre=0.;
  {
    vec3 q=reefSite;
    float z=q.z,y=q.y,x=abs(q.x);
    int kind=int(bodyField.x+.5);
    float L=bodyField.y,H=bodyField.z,W=bodyField.w;
    vec2 cells=vec2(z+.073*q.x,y*H+.385*x*W);
    vec2 plan=vec2(z,q.x*W-.263*y*H);
    float intensity=dot(diffuseColor.rgb,vec3(.28,.61,.11));
    float sizePx=max(fwidth(z),fwidth(y*H)+fwidth(q.x*W));
    float freckles=patches(cells*116.);
    float shade=patches(cells*21.+vec2(.21,3.8));
    float edgeLight=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
`

export const tissuesEnd = `
    diffuseColor.rgb=max(vec3(.001),diffuseColor.rgb);
  }
`

// Differentiate a height field locked to the rest mesh. This keeps fine
// ridges attached to the skin when the tail, fins or mantle are deforming.
export const surfaceNormal = `
  {
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 bx=cross(dy,normal),by=cross(normal,dx);
    float det=dot(dx,bx);
    vec3 gradient=sign(det)*(dFdx(tissueHeight)*bx+dFdy(tissueHeight)*by);
    float denom=max(1.e-12,max(abs(det),length(gradient)*2.1));
    normal=normalize(normal-gradient/denom);
  }
`
export const wetLight = `
  {
    vec3 viewDir=normalize(vViewPosition);
    float fresnel=1.-abs(dot(viewDir,normal));
    vec3 skyRay=reflect(-viewDir,normal);
    float roof=smoothstep(.03,.81,skyRay.y);
    float glint=smoothstep(.41,.886,skyRay.y)*(1.-smoothstep(.866,1.,skyRay.y));
    float sky=.024*roof+.052*glint+.093*pow(fresnel,3.);
    outgoingLight+=nacre*(vec3(.54,.79,1.)*sky+vec3(.033,.048,.05)*fresnel);
  }
`

export const patterns = {
  scale: `
    float rows=skinParams.x;
    float density=skinParams.y;
    float lineY=skinParams.z+.066*sin((z+.241)*5.97);
    float pearl=skinParams.w;
    float guard=1.-smoothstep(.23,1.11,sizePx*rows);
    float body=interval(-.326,.203,.104,z)*interval(.182,.761,.164,y);
    float finBase=smoothstep(.235,.371,-z);
    float midFin=smoothstep(.266,.424,abs(y-.493))*interval(-.28,.071,.085,z);
    float blade=smoothstep(.281,.449,x)*interval(.027,.154,.094,z);
    if(kind==2||kind==14||kind==20)blade=0.;
    float fins=max(max(finBase,midFin),blade);
    float scaled=guard*density*(1.-fins)*body;
    vec2 sq=vec2((z-.045*pow(abs(y-.494),1.6))*rows,(y-lineY)*H*rows*1.24);
    sq.x+=.5*mod(floor(sq.y),2.);
    float random=grainAt(floor(sq));
    vec2 unit=fract(sq)-.5;
    float rim=unit.x+.967*unit.y*unit.y-.231;
    float ring=stroke(rim,.105)*(1.-smoothstep(.39,.5,abs(unit.y)));
    float shield=1.-smoothstep(.02,.457,length(unit));
    float groove=stroke(rim-.123,.108);
    float sheen=smoothstep(.79,.992,random)*shield;
    float lateral=stroke(y-lineY,.0078)*interval(-.361,.192,.094,z);
    float pores=.5+.5*cos(rows*5.63*z);
    tissueHeight+=(.045*ring-.016*groove+.011*shield)*scaled*L/rows;
    tissueHeight+=.009*L/rows*lateral*pores;
    float ink=mix(1.,.952+random*.097+.121*shield-.213*ring,scaled);
    diffuseColor.rgb*=ink*(1.-.163*lateral);
    vec3 silver=vec3(.78,.93,1.)*(.46+.54*edgeLight);
    diffuseColor.rgb+=silver*pearl*(scaled*(.041*sheen+.021*groove)+.048*lateral*pores);
    // The rays of a fin diverge from its hinge. Thin membranes carry less
    // pigment and catch a soft band of light between adjacent rays.
    float fan=finBase>.05?atan((y-.497)*H,-z-.249):
              (midFin>.05?atan(z+.062,abs(y-.5)*H):atan(y-.481,x+.19));
    float rayFreq=finBase>.05?78.:64.;
    float veil=(1.-smoothstep(.012,.068,fwidth(fan)))*fins;
    float rib=pow(.5+.5*cos(fan*rayFreq),3.);
    diffuseColor.rgb*=1.+veil*(rib-.34)*.213;
    diffuseColor.rgb+=silver*veil*materialVeil*(.102+.139*rib);
    tissueHeight+=L*veil*rib*.00033;
    nacre=(.171+.75*pearl)*(1.+.46*fins);
    if(kind==1){
      float yellow=interval(.145,.294,.063,z)*smoothstep(.213,.419,x);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.936,.674,.048)*(.77+.24*rib),yellow*.91);
      float cheek=interval(.209,.424,.075,z)*interval(.257,.567,.156,y);
      diffuseColor.rgb+=vec3(.017,.041,.092)*cheek*freckles;
    }else if(kind==2){
      float face=stroke(y-.542,.014)*smoothstep(.424,.492,z);
      float band=smoothstep(.31,.77,intensity);
      float orange=1.-band;
      diffuseColor.rgb*=mix(vec3(1.,.927,.863),vec3(1.25,1.073,.966),orange);
      float edge=smoothstep(.378,.492,abs(y-.506))*smoothstep(-.31,-.17,z);
      diffuseColor.rgb*=1.-.65*edge-.5*face;
      float tailEdge=smoothstep(.443,.49,-z);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.218,.019)*(.78+.18*rib),tailEdge*(1.-smoothstep(.483,.496,-z)));
    }else if(kind==3){
      float mark=abs(z-.314+.054*(y-.525));
      float middle=abs(z-.116+.048*(y-.512)-.017*sin(y*5.));
      float rear=abs(z+.084+.114*(y-.55)-.019*sin(6.7*y));
      float copper=min(min(mark*.9,middle*.91),rear*.736);
      float backBand=smoothstep(.226,.289,-z);
      vec3 white=vec3(.725,.804,.752)*(.867+.116*shade+.076*freckles);
      vec3 gold=mix(vec3(.772,.244,.017),vec3(1.,.711,.096),.47+.45*sin(y*7.+.7));
      float edge=stroke(copper-.049,.009);
      vec3 stripe=mix(white,gold,max(1.-smoothstep(.042,.056,copper),backBand));
      stripe=mix(stripe,vec3(.106,.06,.021),.717*edge);
      stripe*=.91+.079*cos(y*119.)+.102*ring;
      float darkEye=irisBand(vec2(z+.242,y-.799),vec2(.041,.063));
      stripe=mix(stripe,vec3(1.,.785,.416),1.-smoothstep(1.12,1.34,darkEye));
      stripe=mix(stripe,vec3(.02,.014,.006),1.-smoothstep(.88,1.04,darkEye));
      stripe*=1.-.891*stroke(z+.365,.012);
      stripe=mix(stripe,vec3(.443,.526,.496)*(.67+.34*rib),smoothstep(.383,.435,-z));
      stripe=mix(stripe,vec3(.93,.612,.152)*(.67+.29*rib),blade*.773);
      diffuseColor.rgb=mix(diffuseColor.rgb,stripe,.968);
      tissueHeight+=L*.00026*sin(y*119.);
    }else if(kind==4){
      float band=stroke(fract((z+.106*y)*16.)-.45,.186);
      diffuseColor.rgb=min(diffuseColor.rgb,vec3(.574,.451,.375));
      diffuseColor.rgb*=vec3(1.22,.897,.837)*(.839+.292*band);
      diffuseColor.rgb+=vec3(.061,.035,.038)*smoothstep(.085,.29,intensity);
    }else if(kind==5){
      float bars=pow(.5+.5*cos(42.*(z+.038*y)+.41*sin(y*6.)),3.)*body;
      diffuseColor.rgb*=vec3(1.65,1.34,1.19);
      diffuseColor.rgb+=bars*vec3(.285,.137,.103)+vec3(.031,.01,.004)*shade;
      float notch=abs(fract(z*36.44+.817)-.5);
      float comb=smoothstep(.804,.958,y-.161*notch)*interval(-.114,.131,.047,z);
      diffuseColor.rgb*=1.-.84*comb;
    }else if(kind==6||kind==8||kind==25){
      float flank=smoothstep(.016,.197,x);
      float mid=interval(.23,.58,.227,y);
      diffuseColor.rgb+=vec3(.219,.314,.354)*mid*flank*(.19+.57*shade+.23*freckles);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.714,.978),smoothstep(.54,.871,y));
      float finlet=interval(-.389,-.214,.065,z)*smoothstep(.085,.238,abs(y-.5));
      if(kind==8)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.731,.516,.122),.62*finlet);
      if(kind==6){
        float band=stroke(fract(y*17.65+.78*z)-.5,.179)*interval(.24,.422,.073,y);
        diffuseColor.rgb*=1.-.394*band*body;
      }
    }else if(kind==7){
      float adhesive=smoothstep(.668,.789,y)*interval(.164,.396,.059,z)*(1.-smoothstep(.056,.196,x));
      float slat=sin(383.*z+11.*x);
      tissueHeight+=L*.00072*slat*adhesive;
      diffuseColor.rgb+=vec3(.134,.117,.088)*(.54+.46*slat)*adhesive;
      diffuseColor.rgb*=1.-.43*stroke(y-.568-.123*z,.109)*interval(-.219,.432,.154,z);
    }else if(kind==9||kind==15){
      float lozenge=abs(unit.x)+abs(unit.y);
      float hard=stroke(lozenge-.42,.071);
      diffuseColor.rgb*=1.-.196*hard*scaled;
      tissueHeight+=L*.00034*scaled*hard;
      if(kind==15){
        float plate=stroke(y-.474-.082*sin(6.*z),.056)*interval(-.326,.218,.113,z);
        float point=pow(.5+.5*cos(128.*z),2.);
        tissueHeight+=L*.0011*plate*point;
        diffuseColor.rgb+=vec3(.115,.101,.078)*point*plate;
      }
    }else if(kind==10||kind==13){
      float cheek=smoothstep(.123,.292,z)*interval(.221,.599,.142,y);
      float speck=smoothstep(.61,.91,patches(cells*117.));
      diffuseColor.rgb+=vec3(.021,.071,.104)*speck*cheek;
      diffuseColor.rgb+=vec3(.083,.042,.006)*stroke(y-.219,.151)*body;
      if(kind==10)diffuseColor.rgb*=vec3(.921,.871,1.143);
      if(kind==13){
        float thin=1.-smoothstep(.041,.47,diffuseColor.a);
        float fringe=smoothstep(.03,.24,diffuseColor.g-diffuseColor.r*1.14);
        vec3 flax=vec3(.314,.258,.128)*(.727+.318*rib+.214*shade);
        diffuseColor.rgb=mix(diffuseColor.rgb,flax,max(thin*.8,fringe*.98));
        diffuseColor.rgb+=vec3(.045,.044,.036)*scaled;
      }
    }else if(kind==11||kind==12){
      float stripe=kind==11?stroke(fract(10.27*y-.291*z)-.5,.119):stroke(y-.539,.116)*smoothstep(.27,.75,shade);
      diffuseColor.rgb*=1.-stripe*body*.329;
    }else if(kind==14){
      float blue=stroke(y-.587-.052*cos(z*7.68),.054)*interval(-.158,.44,.113,z);
      diffuseColor.rgb+=vec3(.029,.356,.413)*blue*(.771+.427*freckles);
      diffuseColor.rgb+=vec3(.057,.066,.079)*fins;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.281,.839,.731),smoothstep(.156,.37,-z));
    }else if(kind==16||kind==20){
      float tint=kind==20?.121:.069;
      diffuseColor.rgb*=1.-.176*stroke(y-.426,.014)*smoothstep(.452,.492,z);
      diffuseColor.rgb+=vec3(1.,.697,.273)*tint*shield*scaled;
      diffuseColor.rgb*=1.+.073*body*(patches(cells*32.)-.5);
    }else if(kind==17){
      float flash=step(.867,random)*guard*body*shield;
      diffuseColor.rgb+=vec3(.376,.304,.121)*flash;
      diffuseColor.rgb+=vec3(.097,.066,.014)*body;
      tissueHeight+=L*.00048*flash;
    }else if(kind==18||kind==19||kind==21){
      float band=interval(-.232,.196,.1,z)*stroke(y-.504,.16);
      vec3 blush=kind==19?vec3(.163,.088,.023):vec3(.142,.044,.036);
      diffuseColor.rgb+=blush*band*(.43+.75*shade);
      if(kind==21)diffuseColor.rgb+=vec3(.17,.057,.033)*midFin*(1.-smoothstep(.3,.4,y));
    }else if(kind==22||kind==23){
      vec3 tint=kind==22?vec3(.162,.062,.015):vec3(.111,.027,.059);
      diffuseColor.rgb+=tint*stroke(y-.48,.069)*body;
      diffuseColor.rgb+=silver*.042*shield*scaled;
    }else if(kind==24){
      diffuseColor.rgb*=vec3(1.21,1.119,1.187);
      diffuseColor.rgb+=vec3(.107,.134,.171)*body*smoothstep(.057,.295,intensity);
    }else if(kind==26){
      float spot=irisBand(vec2(z+.018,y-.498),vec2(.046,.063));
      diffuseColor.rgb*=1.-.437*(1.-smoothstep(.72,1.14,spot));
      diffuseColor.rgb+=vec3(.107,.082,.026)*stroke(spot-1.42,.183);
    }
  `,
  shark: `
    float center=skinParams.x;
    float level=skinParams.y;
    float halfHeight=skinParams.z;
    float rows=skinParams.w;
    float guide=1.-smoothstep(.24,1.12,sizePx*rows);
    float cheek=smoothstep(.04,.137,x);
    float slit=(y-level)/halfHeight;
    float gillHeight=stroke(slit,1.4);
    float gap=kind==9?.016:kind==4?.024:kind==1?.0107:.0117;
    float branch=((z-center)-.0058*(1.-slit*slit)+.004*slit)/gap;
    float line=stroke(fract(branch+.5)-.5,.205);
    float fold=stroke(fract(branch+.33)-.5,.179);
    float gate=gillHeight*interval(-2.089,2.13,.32,branch)*cheek;
    float groove=kind==5||kind==8?.425:.162;
    float denticle=patches(cells*rows);
    float current=patches(cells*vec2(16.,62.));
    diffuseColor.rgb*=1.+.117*(denticle-.5)*guide+.069*(current-.5);
    diffuseColor.rgb*=1.-line*gate*groove;
    diffuseColor.rgb+=vec3(.039,.036,.032)*fold*gate;
    tissueHeight+=L*(.00013*denticle*guide+gate*groove*(fold*.00036-.00046*line));
    nacre=.38+.21*edgeLight;
    if(kind==1||kind==2){
      float top=smoothstep(.861,.935,y);
      float tip=max(smoothstep(.409,.471,x),top);
      if(kind==2)tip*=1.-smoothstep(.02,.177,z);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.021,.022),.67*tip);
      float seam=stroke(y-.336-.189*(z-.42),.037)*interval(-.295,.402,.086,z);
      diffuseColor.rgb+=vec3(.105,.105,.087)*seam;
    }else if(kind==3||kind==6){
      float band=stroke(y-.388-.067*sin(z*9.),.213);
      float back=smoothstep(.492,.773,y);
      diffuseColor.rgb+=vec3(.027,.042,.053)*band*shade;
      if(kind==6)diffuseColor.rgb*=mix(vec3(1.),vec3(.531,.846,1.13),back);
      nacre=kind==6?.853:.541;
    }else if(kind==4){
      float ribs=stroke(y-.57-.073*sin(z*10.),.023)
               +stroke(y-.654-.056*sin(z*11.),.019);
      float side=interval(-.315,.266,.055,z)*cheek;
      diffuseColor.rgb+=vec3(.054,.076,.083)*ribs*side;
      tissueHeight+=L*.0013*ribs*side;
    }else if(kind==5){
      float head=smoothstep(.39,.451,z);
      diffuseColor.rgb+=vec3(.053,.068,.071)*shade*head;
      tissueHeight+=head*L*.000247*freckles;
    }else if(kind==7){
      float bars=pow(.5+.5*cos(z*83.+2.*sin(y*6.2)+1.4*shade),3.);
      diffuseColor.rgb*=1.-.263*bars*smoothstep(.41,.648,y)*interval(-.361,.292,.121,z);
    }else if(kind==8){
      float jaw=smoothstep(.218,.341,z)*(1.-smoothstep(.265,.485,y));
      float tooth=smoothstep(.45,.831,intensity);
      float blush=.24+.21*shade+.136*freckles+.19*jaw;
      vec3 rose=vec3(.35,.152,.137)*(.841+.32*current);
      diffuseColor.rgb=mix(diffuseColor.rgb,rose,blush*(1.-tooth));
      float nose=smoothstep(.383,.46,z);
      diffuseColor.rgb+=vec3(.099,.051,.041)*nose*denticle;
      tissueHeight+=nose*L*.00038*denticle*guide;
    }else if(kind==9){
      float dapple=patches(cells*38.);
      diffuseColor.rgb*=1.04+.186*dapple;
      float snout=smoothstep(.348,.452,z)*(1.-smoothstep(.42,.613,y));
      diffuseColor.rgb+=vec3(.034,.026,.017)*snout*shade;
    }
  `,
  whale: `
    float ventZ=skinParams.x;
    float crest=skinParams.y;
    float pore=skinParams.z;
    float shine=skinParams.w;
    float upper=smoothstep(crest-.112,crest+.057,y);
    vec2 snout=vec2(z-ventZ,x*W);
    float twin=(kind==4||kind==5||kind==8)?1.:0.;
    vec2 aperture=vec2(snout.x,abs(snout.y-twin*(.004+.17*snout.x)));
    aperture.x+=.003*sin(99.*snout.y);
    float vent=length(aperture/vec2(pore*.557,pore*(twin>.5?.14:.358)));
    float lip=stroke(vent-1.21,.52)*upper;
    float hole=(1.-smoothstep(.41,.976,vent))*upper;
    diffuseColor.rgb*=1.-.839*hole+.079*lip;
    tissueHeight+=L*pore*(lip*.065-hole*.132);
    float tiny=patches(cells*vec2(112.,191.));
    float detail=1.-smoothstep(.005,.014,sizePx);
    tissueHeight+=L*detail*.000165*(tiny-.5);
    diffuseColor.rgb*=.963+.075*shade+.075*(tiny-.5)*detail;
    nacre=shine;
    if(kind==1){
      float nose=smoothstep(.371,.477,z);
      float whisker=step(.73,freckles)*nose*smoothstep(.2,.421,y);
      diffuseColor.rgb+=vec3(.04,.024,.016)*nose*shade;
      diffuseColor.rgb*=1.-.226*whisker;
      tissueHeight+=L*(.00031*freckles+.00084*whisker)*nose;
      float crease=stroke(y-.496-.421*(z-.479),.014)*smoothstep(.431,.48,z);
      diffuseColor.rgb*=1.-.31*crease;
    }else if(kind==2||kind==3||kind==7){
      float center=kind==2?.299:kind==3?.412:.382;
      float corner=kind==2?.371:kind==3?.429:.44;
      float a=clamp((z-corner)/(.5-corner),0.,1.);
      float smile=kind==2?center-.07*a-.043*sin(a*3.1416):
        kind==3?center-.015*sin(a*3.1416):center-.041*sin(2.4*a);
      float edge=kind==3?stroke(y-smile,.0063)*smoothstep(corner-.004,corner+.008,z):0.;
      tissueHeight-=edge*L*.00061;
      diffuseColor.rgb*=1.-.659*edge;
      float head=interval(.155,.377,.112,z)*interval(.284,.638,.217,y);
      diffuseColor.rgb+=vec3(.022,.031,.042)*shade*head;
      if(kind==3){
        float saddle=interval(-.151,-.049,.066,z)*smoothstep(.492,.62,y)*smoothstep(.046,.124,x);
        diffuseColor.rgb+=vec3(.042,.051,.057)*saddle;
      }
    }else if(kind==4||kind==8){
      // Long pleats run back from the tip of a rorqual's lower jaw.
      float chin=kind==8?.565:.67;
      float throat=(1.-smoothstep(chin-.146,chin+.023,y))*interval(-.071,.413,.094,z)
        *(1.-smoothstep(.168,.321,x));
      float fold=cos((x*W+y*H*.27)*621.+.72*sin(z*31.));
      diffuseColor.rgb*=1.-throat*(.051+.095*fold);
      tissueHeight+=L*.000354*throat*fold;
      if(kind==4){
        diffuseColor.rgb+=vec3(.048,.057,.068)*patches(cells*37.)*smoothstep(.167,.527,y);
      }else{
        float knob=smoothstep(.701,.846,patches(cells*57.))*smoothstep(.346,.42,z)*smoothstep(.56,.776,y);
        diffuseColor.rgb+=vec3(.083,.081,.074)*knob;
        tissueHeight+=L*.00089*knob;
      }
    }else if(kind==5){
      float rough=smoothstep(.078,.36,intensity)*smoothstep(.162,.431,z);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.21,1.097,.842)*(.684+.624*freckles),rough);
      tissueHeight+=L*.00198*rough*freckles;
    }else if(kind==6){
      float ivory=smoothstep(.214,.246,z);
      float thread=cos(z*621.+atan(q.x,y-.422));
      tissueHeight+=L*.000141*ivory*thread;
      diffuseColor.rgb*=mix(vec3(1.),vec3(.886,.778,.639)*(.91+.139*thread),ivory);
    }
  `,
  ray: `
    float plate=1.-smoothstep(.142,.314,-z);
    float back=smoothstep(.249,.596,y);
    float grain=patches(cells*skinParams.x+q.x*13.);
    float dots=pow(grain,3.)*plate;
    float guide=1.-smoothstep(.005,.016,sizePx);
    nacre=skinParams.w;
    tissueHeight+=L*(.00047*guide*dots+.00015*shade);
    diffuseColor.rgb*=1.-dots*back*skinParams.y;
    if(kind==1){
      float cape=stroke(z-.297+.576*x,.043)*interval(.054,.421,.092,x)*back;
      float speck=step(.746,patches(vec2(x,z)*58.))*(1.-back)*plate;
      diffuseColor.rgb+=vec3(.214,.219,.226)*cape;
      diffuseColor.rgb*=1.-.51*speck;
    }else if(kind==2){
      float ripple=patches(vec2(x,z)*64.);
      diffuseColor.rgb*=1.+.21*plate*(ripple-.5);
      float band=stroke(z-.244+.5*x,.024)*back;
      diffuseColor.rgb+=vec3(.052,.031,.017)*band;
    }else{
      float rim=smoothstep(.41,.482,x);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.455,.263,.154)*(.67+.364*shade),.28*back);
      diffuseColor.rgb+=vec3(.041,.032,.019)*rim;
      float thorns=stroke(x,.017)*interval(-.251,.239,.052,z)*back;
      tissueHeight+=L*.00098*thorns*(.57+.43*cos(z*195.));
    }
  `,
  shell: `
    float center=skinParams.x;
    float level=skinParams.y;
    float zones=skinParams.z;
    vec2 plane=vec2(z,q.x*W+.13*y*H);
    vec2 field=plane*zones+vec2(.17*shade,.116*freckles);
    vec2 domain=mix(plane,cells,.26);
    float spots=patches(domain*zones);
    float studs=pow(smoothstep(.57,.898,spots),2.);
    float detail=1.-smoothstep(.005,.023,sizePx);
    float back=smoothstep(level-.123,level+.053,y);
    nacre=skinParams.w+.137*edgeLight;
    if(kind==1){
      float scales=stroke(fract(y*25.+.214*x)-.5,.143);
      float rings=stroke(fract(z*8.46)-.53,.174);
      float ridge=max(scales*.4,rings*.3)*(1.-smoothstep(.64,.83,y));
      diffuseColor.rgb*=vec3(1.38,.912,.524)*(1.+.32*ridge-.143*studs);
      diffuseColor.rgb+=vec3(.107,.023,.005)*shade;
      tissueHeight+=L*.00193*ridge;
    }else if(kind==2||kind==3||kind==5||kind==6||kind==8){
      float shield=interval(center-.277,center+.233,.061,z)*(1.-smoothstep(.233,.391,x));
      float skin=1.-shield;
      float dotMask=patches(cells*64.);
      float kernel=dotMask*.73+.27*freckles;
      float dry=shield*back;
      float scute=sin(167.*(x*W+.093*z)+1.4*shade);
      float scratch=stroke(scute-.77,.137)*dry;
      tissueHeight+=L*(.000578*skin*kernel+.000217*scratch)*detail;
      diffuseColor.rgb*=1.+skin*.145*(kernel-.48)-.095*scratch;
      if(kind==2||kind==3||kind==8){
        float bandZ=fract((z-center)*7.84+.19*sin(19.*x)+.065*shade);
        float borders=stroke(bandZ-.53,.046);
        borders=max(borders,stroke(x-.096-.018*sin(41.*z),.009));
        float outlines=borders*dry;
        diffuseColor.rgb*=1.-outlines*(kind==3?.47:.207);
        tissueHeight-=L*.00097*outlines;
        diffuseColor.rgb+=vec3(.081,.042,.019)*dry*spots;
        if(kind==8)diffuseColor.rgb+=vec3(.112,.016,.004)*skin*studs;
      }else if(kind==5){
        float rib=pow(.5+.5*cos((q.x+.019*z)*67.),3.)*dry;
        diffuseColor.rgb+=vec3(.079,.093,.092)*rib;
        tissueHeight+=L*.00071*rib;
      }else{
        // Keep the rescue number legible on the dorsal shell.
        float streak=stroke(x-.27,.059)*dry;
        diffuseColor.rgb+=vec3(.063,.06,.021)*streak*shade;
      }
    }else if(kind==4){
      float central=stroke(x,.027)*interval(-.401,.101,.163,z);
      float cover=back*(1.-smoothstep(.14,.377,z));
      float side=stroke(x-.236-.431*pow(abs(z+.19),1.52),.029);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.211,.907,.596),cover);
      diffuseColor.rgb+=vec3(.062,.035,.01)*cover*shade;
      tissueHeight+=L*.000826*cover*(central+side+studs*.34);
    }else if(kind==7||kind==9||kind==11){
      float belly=1.-smoothstep(.156,.429,y);
      float dapple=patches(domain*23.);
      float dot=patches((cells+plane)*33.);
      float beads=smoothstep(.738,.861,dot)*detail;
      if(kind==7){
        float ridge=smoothstep(.384,.72,y);
        vec3 red=mix(vec3(.527,.228,.088),vec3(.196,.039,.017),ridge);
        vec3 spines=vec3(.633,.351,.156)*beads;
        vec3 shell=red*(.536+.718*dapple+.283*spots)+spines;
        shell=mix(shell,vec3(.693,.504,.307)*(.73+.346*spots),belly*.569);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.614,.483,.318),shell,.823);
        diffuseColor.rgb*=1.-.316*studs;
      }else if(kind==9){
        float claw=smoothstep(.133,.248,z);
        diffuseColor.rgb+=vec3(.263,.031,.011)*claw*(.38+.62*dapple);
        diffuseColor.rgb+=vec3(.437,.238,.137)*beads*claw;
      }else{
        float pattern=pow(.5+.5*cos(z*83.+1.62*shade),4.)*smoothstep(.069,.281,-z);
        diffuseColor.rgb+=vec3(.251,.122,.043)*pattern;
        diffuseColor.rgb+=vec3(.179,.136,.096)*beads;
      }
      nacre=.377;
      tissueHeight+=L*detail*(.00067*beads+.000246*studs);
    }else if(kind==10){
      float grain=patches(plane*113.);
      float star=cos(5.*atan(q.x,z));
      float top=smoothstep(.318,.653,y);
      diffuseColor.rgb*=.958+.051*star+.18*(grain-.5);
      diffuseColor.rgb+=vec3(.097,.058,.031)*shade*top;
      tissueHeight+=L*detail*(.001716*studs+.0014*grain)*top;
    }else{
      float rim=sin(147.*y+4.41*x+2.63*shade);
      float growth=pow(.5+.5*rim,3.);
      float lip=smoothstep(.654,.845,y);
      if(mantleSurface>.5){
        float dot=smoothstep(.571,.897,spots);
        diffuseColor.rgb+=vec3(.016,.143,.164)*dot;
        nacre=.622;
        tissueHeight+=L*.00183*dot*detail;
      }else{
        tissueHeight+=L*.00132*growth*detail*(1.-lip);
        diffuseColor.rgb*=1.-.137*growth*(1.-lip);
      }
    }
  `,
  soft: `
    float rows=skinParams.x;
    float scale=skinParams.y;
    float red=skinParams.z;
    float detail=1.-smoothstep(.32,1.26,sizePx*rows);
    float spot=patches(vec2(z+.13*q.x,y*H+.231*x*W)*rows);
    float dots=pow(smoothstep(.552,.943,spot),1.65)*detail;
    float grain=patches(cells*(rows*.56));
    float blush=shade*.48+.193*freckles+.29*grain;
    nacre=skinParams.w;
    diffuseColor.rgb*=1.-scale*.447*dots;
    tissueHeight+=L*detail*(.00032*spot+.00017*grain);
    if(kind==2||kind==8||kind==9){
      float skirt=smoothstep(.12,.438,x);
      float mantle=(1.-smoothstep(-.249,-.027,z))*(1.-skirt);
      vec3 ochre=kind==8?vec3(.268,.076,.059):vec3(.341,.146,.069);
      float freckle=patches(cells*154.);
      float chroma=step(.657,freckle)*detail;
      float pattern=cos(127.*z+4.7*y+2.4*sin(11.*x)+5.731*shade);
      diffuseColor.rgb=mix(diffuseColor.rgb,ochre*(.718+.78*grain),(.212+.477*mantle+.17*shade)*red);
      diffuseColor.rgb*=1.-red*(.396*chroma+.4*dots);
      diffuseColor.rgb+=vec3(.021,.046,.054)*skirt*(.631+.41*pattern);
      if(kind==9){
        float suckers=stroke(y-.2,.16)*smoothstep(.097,.251,z);
        float warts=smoothstep(.458,.731,grain);
        diffuseColor.rgb*=vec3(1.326,.889,.779);
        diffuseColor.rgb+=vec3(.153,.092,.057)*warts*detail;
        diffuseColor.rgb+=vec3(.089,.049,.034)*suckers;
        tissueHeight+=L*(.00083*warts+.0011*dots)*detail;
      }else{
        float dorsal=smoothstep(.549,.796,y);
        float zebra=pow(.5+.5*pattern,3.);
        diffuseColor.rgb*=1.-zebra*mantle*dorsal*(kind==8?.417:.219);
        diffuseColor.rgb+=vec3(.009,.058,.087)*pow(.5+.5*sin(45.*z+4.*grain),3.)*dorsal;
        tissueHeight+=L*.00033*mantle*zebra;
      }
    }else if(kind==1||kind==4||kind==5||kind==6){
      float jaw=smoothstep(.379,.462,z)*(1.-smoothstep(.32,.517,y));
      float lower=1.-smoothstep(.142,.472,y);
      diffuseColor.rgb+=vec3(.048,.038,.027)*lower*shade;
      if(kind==1){
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.693,.487,.137),.47*dots);
        diffuseColor.rgb+=vec3(.123,.038,.013)*jaw;
      }else if(kind==4){
        diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.923,1.214),smoothstep(.32,.74,y));
        diffuseColor.rgb+=vec3(.027,.043,.039)*stroke(y-.564,.084)*grain;
      }else if(kind==5){
        diffuseColor.rgb*=1.-.332*dots*smoothstep(.188,.62,y);
        diffuseColor.rgb+=vec3(.047,.031,.021)*jaw;
      }else{
        diffuseColor.rgb*=vec3(1.183,1.13,.91);
        diffuseColor.rgb*=1.-.396*smoothstep(.493,.827,patches(cells*43.));
        diffuseColor.rgb+=vec3(.144,.079,.036)*lower;
      }
    }else if(kind==3||kind==7){
      vec3 bloom=kind==3?vec3(.098,.041,.016):vec3(.132,.093,.043);
      diffuseColor.rgb+=bloom*blush;
      tissueHeight+=L*.00052*dots;
      if(kind==7)diffuseColor.rgb*=1.-.239*smoothstep(.268,.47,x);
    }else if(kind==10){
      float back=smoothstep(.295,.734,y);
      float fleck=smoothstep(.638,.869,patches(plan*78.));
      diffuseColor.rgb+=vec3(.088,.063,.041)*fleck*back;
      diffuseColor.rgb*=1.-.311*back*dots;
      tissueHeight+=L*.00085*back*dots;
    }
  `,
}
