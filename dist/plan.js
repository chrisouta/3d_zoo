import { isSea, isGallery, circuit } from './delta.js'
// Names, interpretation and viewing directions for the 21 habitats.
export const areas = [
  [
    ['稀树草原', 'African Savanna', 'アフリカのサバンナ'],
    [
      '从木栈道望向水塘，先看长颈鹿沿着树冠下缘取食的高度，再把视线降到斑马的肩线。沿水岸走到浅滩看白犀牛，再上支路俯瞰鸵鸟与狐獴。',
      'Follow the lower branches of the acacias to the giraffes, then look down to the shoulder line of a zebra. The white rhinos stand on the far side of the watering hole.',
      'デッキから水場を望み、アカシアの枝に届くキリンの高さとシマウマの肩の高さを比べてみましょう。浅瀬の向こうにはシロサイがいます。',
    ],
    '#947335',
    [-7.55, 1.65, -4.58, 2.43, -10, 52],
  ],
  [
    ['象群与河湾', 'River Bend', 'ゾウのいる川辺'],
    [
      '象群所在的高岸向中央的泥滩缓缓降低。观察河马露出水面的耳朵、眼睛和鼻孔，再到隔开的窄湾寻找鳄鱼。',
      'The bank slopes down from the elephants to the hippo pool. Look for ears, eyes and nostrils just above the surface. A separate inlet lies beyond the rocks.',
      'ゾウのいる岸からカバの水場へと地面が低くなります。水面に並ぶ耳、目、鼻の穴に注目。岩場の先には別の入り江があります。',
    ],
    '#91603b',
    [-20, -2.6, -19, 1.45, -10, 56],
  ],
  [
    ['岩岭猎手', 'Rocky Ranges', '岩場のハンター'],
    [
      '岩脊把几处独立的领地隔开。沿玻璃前行，比较长腿的猎豹、擅长攀爬的花豹和伏在林下的虎，留意它们的肩部和尾巴。',
      'Rock ridges divide the ranges. Compare a cheetah’s long legs with the powerful shoulders of a leopard, then look among the trees for the stripes of a tiger.',
      '岩の尾根がそれぞれのすみかを隔てています。チーターの長い脚とヒョウのたくましい肩を比べ、木陰にトラの縞を探してみましょう。',
    ],
    '#8f583d',
    [-24, -2, -24, 1.15, -8, 52],
  ],
  [
    ['雨林树冠', 'Canopy Forest', '熱帯の樹冠'],
    [
      '从林地到高枝，顺着不同高度寻找动物。金刚鹦鹉停在枝头，大巨嘴鸟从林间飞过，林下的树根和倒木为小动物提供了藏身处。',
      'Scan from the forest floor up to the branches. Look for macaws on a perch, a toucan in flight and small animals sheltering near the fallen trunks.',
      '森の地面から梢へ視線を動かしましょう。頭上にはコンゴウインコやオオハシ、足元には小さな動物の隠れ家になる根や倒木があります。',
    ],
    '#38624e',
    [-23.8, -2.02, -23.84, 0.976, -7.94, 52],
  ],
  [
    ['两栖爬行馆', 'Amphibians & Reptiles', '両生類と爬虫類'],
    [
      '绕过穹顶下的两座绿岛，从暖色岩台走向潮湿林床。先读玻璃前的铭牌，再靠近看趾垫、眼鳞和盘绕在枝头的身体。',
      'Follow the twin circular paths from warm rock ledges to humid forest floors. Follow the labels to inspect toe pads, scales and bodies coiled around branches.',
      '暖かな岩場と湿った林床の間を進みます。ガラスの手前にある解説を目印に、指先の吸盤やうろこ、枝に巻きつく体を観察しましょう。',
    ],
    '#436455',
    [-27, 0.35, -21, 1.41, -2.65, 60],
  ],
  [
    ['昆虫与蛛形纲', 'Insects & Arachnids', '昆虫とクモの仲間'],
    [
      '展柜保留动物原有的大小。选中铭牌后，镜头会靠近叶片和枯木。试着数一数足的数量，比较昆虫与蜘蛛。',
      'The small habitats keep their occupants at life size. Select a label to bring a leaf or a piece of bark into close view. Count the legs of an insect and a spider.',
      '展示ケースの中の動物は実物大です。解説板を選ぶと葉や樹皮にぐっと近づけます。昆虫とクモの脚を数え、違いを見つけましょう。',
    ],
    '#656636',
    [-26.47, 0.34, -22.16, 1.59, -3.12, 57],
  ],
  [
    ['珊瑚礁海域', 'Coral Reef', 'サンゴ礁の海'],
    [
      '大窗前的鱼群绕着珊瑚巡游。再转身看壁龛里的小水槽，留意海马的尾巴、水母的伞部和海葵的触手。',
      'Watch the shoals winding around the coral through the long window. Turn to the smaller tanks to examine a seahorse’s tail, a jelly’s bell and anemone tentacles.',
      '大きな窓からサンゴの間を泳ぐ魚の群れを眺めましょう。振り返ると小さな水槽にタツノオトシゴの尾、クラゲの傘、イソギンチャクの触手が見えます。',
    ],
    '#116b70',
    [-14, 0.029, -15.54, 1.52, -5.9, 58],
  ],
  [
    ['远洋观测站', 'Open Ocean', '外洋観察室'],
    [
      '这里的观景窗模拟潜入外海的视角。转身比较鲸类和鲨鱼的尾鳍摆动方向。再到冷水展窗，看看一角鲸的长牙和海底的巨蟹。',
      'These virtual windows look out into open water. Watch the sharks, then turn to the whales. Which tails move vertically, and which move from side to side? Find a narwhal and a king crab at the cold-water end.',
      '外洋に潜った視点を再現した観察窓です。サメを見たら、反対側のクジラにも注目。尾びれが動く方向の違いを比べてください。奥の冷たい海ではイッカクとタラバガニを探しましょう。',
    ],
    '#165675',
    [-9.63, 1.31, -5.2, 3.84, -15, 52],
  ],
  [
    ['极地海岸', 'Polar Shores', '極地の海岸'],
    [
      '沿外侧雪岸从北极熊和海象走向南极的帝企鹅，岩脊隔开南北两极的生境。转向湖面，在温带岩岸寻找非洲企鹅和小蓝企鹅。',
      'Follow the outer shore from the polar bear and walruses to the Antarctic emperor penguins beyond the ridge. African and little penguins have separate temperate shores on the lake side.',
      '外側の雪の岸を進み、北極のホッキョクグマやセイウチから岩場の先のコウテイペンギンへ。湖側にはケープペンギンとコガタペンギンの温帯の岩場があります。',
    ],
    '#4e7487',
    [-24.072, -2.12, -27.12, 0.926, -9, 58],
  ],
  [
    ['河流与湖泊', 'Rivers & Lakes', '川と湖'],
    [
      '从沉木下的美洲鳗鲡到开阔水层的鲈鱼，留意嘴的位置和身体轮廓。转过身，小水槽之间的四幅图板串起河湾、支流、河口与外海。',
      'Look among the logs and open water for different body shapes and mouth positions. Four panels between the small tanks trace the route from a river bend to the open sea.',
      '沈木の下や開けた水中の魚を探し、口の位置や体形を比べましょう。小さな水槽の間に並ぶ4枚のパネルは、川のよどみから外洋までの道のりを紹介します。',
    ],
    '#356e70',
    [21.33, 0.27, 23.41, 1.26, -5.27, 49],
  ],
  [
    ['北方针叶林', 'Northern Forest', '北の針葉樹林'],
    [
      '顺着林间空地，寻找驼鹿的鹿角和棕熊隆起的肩部。留心石缝和倒下的树干，体形小的动物常躲在阴影里。',
      'Follow the clearings to spot moose antlers and a brown bear’s shoulder hump. Check the rocks and fallen trunks for smaller animals in the shade.',
      '林の開けた場所にヘラジカの角やヒグマの盛り上がった肩を探します。岩の間や倒木の陰にいる小さな動物もお見逃しなく。',
    ],
    '#465f44',
    [-22.4, -2.19, -25.7, 0.91, -9, 51],
  ],
  [
    ['旱原与湿地', 'Drylands & Wetlands', '乾燥地と湿地'],
    [
      '从砂地走到浅水湿地，沿途比较骆驼宽阔的脚掌与涉禽纤长的腿。越过湿地，前方的红色崖壁标志着风蚀台地的入口。',
      'Between the dry ground and the shallows, compare a camel’s broad feet with the fine legs of a wading bird. Red cliffs beyond the wetland mark the approach to the mesa.',
      '砂地から浅い湿地へと進み、ラクダの幅広い足と水辺の鳥の細長い脚を比べます。湿地の先に赤い岩壁が見えたら、風の台地の入口です。',
    ],
    '#976432',
    [-26.95, -2.32, -25.24, 1.18, -8.8, 57],
  ],
  [
    ['风蚀台地', 'Wind-carved Mesa', '風の台地'],
    [
      '从两座砂岩塔之间望向坡地，先找出赤大袋鼠用来支撑身体的长尾。走上另一侧的木栈道，在岩台下寻找袋獾和斑尾袋鼬。',
      'Look between the sandstone towers for a red kangaroo braced on its long tail. On the other side, take the raised path to spot a Tasmanian devil and a spotted-tailed quoll.',
      '砂岩の間をのぞき、アカカンガルーが長い尾で体を支える様子を観察します。反対側の木道からはタスマニアデビルやオオフクロネコを探しましょう。',
    ],
    '#9b5627',
    [-10.7, -1.89, -9.3, 0.83, -9.43, 48],
  ],
  [
    ['高山草甸', 'Alpine Meadow', '高山の草地'],
    [
      '雪岸过后，牦牛的长毛在坡上格外显眼。顺着竹林找到大熊猫，再回头看看低处的穴兔。坡地和林缘给了它们不同的藏身之处。',
      'Beyond the ice, look for the long coat of a yak on the slope. Follow the bamboo to the giant pandas, then turn to see how rabbits use the lower ground for cover.',
      '雪の岸を過ぎると、斜面に毛の長いヤクがいます。竹林でジャイアントパンダを見つけたら、低い場所にいるアナウサギにも目を向けましょう。',
    ],
    '#506556',
    [-6.245, -1.97, -8.44, 1.74, -8.539, 45],
  ],
  [
    ['山麓林地', 'Wooded Foothills', '山麓の森'],
    [
      '沿缓坡观察白尾鹿，从树根旁辨认出灰松鼠的尾巴。岔路逐渐升到树干中段，从上面可以看到另一侧林地里的犰狳和翎鹑。',
      'Scan the rising ground for white-tailed deer and check the roots for the tail of a grey squirrel. A higher path gives a view down onto armadillos and quail across the clearing.',
      '斜面にはオジロジカ、木の根元にはハイイロリスがいます。枝道を上がると、反対側の林床にアルマジロやウズラの仲間を見下ろせます。',
    ],
    '#426642',
    [-24.87, -2, -22.41, 1.09, -9.415, 44],
  ],
  [
    ['林间沼泽', 'Forest Marsh', '森の湿地'],
    [
      '从亚洲象所在的林缘下到浅水边，看看小天鹅和潜鸭怎样浮在水面。留心芦苇上方飞过的翘鼻麻鸭，再从高架木道俯看短吻鳄。',
      'Walk from the Asian elephants at the forest edge to the swans and ducks in the shallows. Look for a shelduck over the reeds and an alligator below the raised walkway.',
      'アジアゾウのいる林から浅瀬のコハクチョウやカモへ。ヨシの上を飛ぶツクシガモや、高い木道から見えるアリゲーターを探してください。',
    ],
    '#457653',
    [-20.83, -2, -21.81, 1.051, -10.12, 43],
  ],
  [
    ['树梢飞廊', 'Aviary Walk', '鳥の回廊'],
    [
      '先在草地看孔雀拖在身后的长羽，再抬头沿着栖木寻找白胸翡翠和啄木鸟。绕行高处的支路，能从侧面看清仓鸮的脸盘和金雕的钩喙。',
      'Begin with the peacock’s train at ground level. Follow the perches up to a kingfisher and woodpecker. The high path brings the barn owl’s facial disc and the golden eagle’s hooked bill into view.',
      '地面を引くクジャクの飾り羽から枝にとまるカワセミの仲間やキツツキへ。高い木道に回れば、メンフクロウの顔盤とイヌワシの曲がったくちばしを観察できます。',
    ],
    '#527c57',
    [-6.22, -2, -7.64, 0.48, -8.15, 31],
  ],
  [
    ['林溪温室', 'Forest Stream', '渓流の温室'],
    [
      '环绕第一座绿岛，观察鬃狮蜥的喉部和绿鬣蜥的长趾。穿过两座穹顶之间的窄廊，在湿润的叶片上寻找日本雨蛙与红眼树蛙。',
      'Circle the first island to examine a bearded dragon’s throat and an iguana’s long toes. Cross the passage between the domes to spot tree frogs on damp leaves.',
      '最初の緑の島を一周し、アゴヒゲトカゲの喉やイグアナの長い指に注目。ドームを結ぶ通路を抜けたら、濡れた葉の上にアマガエルを探しましょう。',
    ],
    '#4f7257',
    [-30, 0, -21, 1.5, -7, 64],
  ],
  [
    ['花与访客', 'Pollination Garden', '花と訪問者'],
    [
      '从木纹里找出锹甲的大颚，顺着叶脉寻找竹节虫。走到花丛旁，选中铭牌，近看凤蝶的鳞片和棒络新妇织出的蛛网。',
      'Pick out the jaws of a stag beetle against the wood, then trace a stick insect along a leaf. By the flowers, select a label to inspect a swallowtail’s scales or the web of a Jorō spider.',
      '木目にまぎれるクワガタの大あごと、葉脈に沿うナナフシを探します。花のそばの銘板を選び、アゲハの鱗粉やジョロウグモの網も見てみましょう。',
    ],
    '#94663b',
    [-30, 0, -21, 1.5, -7, 64],
  ],
  [
    ['潮间带', 'Tidal Shores', '潮間帯'],
    [
      '走入透明拱廊，让视线跟着鸢鲼从礁石移到头顶。侧面的潮池小窗里有海星、龙虾和砗磲，试着比较它们贴近海底的方式。',
      'Follow an eagle ray from the rocks up over the transparent arch. Compare how a sea star, a spiny lobster and a giant clam rest on the bottom in the tide-pool windows.',
      '透明なトンネルに入り、岩場から頭上へ泳ぐトビエイを目で追います。横の小窓ではヒトデ、イセエビ、シャコガイの海底での姿を比べてみましょう。',
    ],
    '#476d71',
    [-15.81, -0.19, 3.31, 3.43, -0.413, 77],
  ],
  [
    ['深蓝峡谷', 'Blue Canyon', '海底峡谷'],
    [
      '隔着大窗跟随姥鲨和成群的秋刀鱼，再转向海底观察窗。看看巨型章鱼从哪一侧伸出腕足，黄鮟鱇又怎样藏在海床上。',
      'Follow the basking shark and schools of saury through the broad window, then turn to the seabed. Look for the arms of a giant Pacific octopus and the outline of a monkfish.',
      '大きな窓でウバザメやサンマの群れを追ったら、海底の観察窓へ。ミズダコの腕や、海底にまぎれるキアンコウの輪郭を探してください。',
    ],
    '#1d586b',
    [-4.8, 0.83, -5.27, 2.79, -12.2, 39],
  ],
].map(([title, guide, color, start], id) => ({
  id,
  title,
  guide,
  color,
  start,
  room: isGallery(id) ? 'glass' : isSea(id) ? 'sea' : 'land',
}))
areas[4].start = [-30, 0, -22, 1.51, -7, 63]
areas[5].start = [-30, 0, -22, 1.51, -7, 63]
export const orderedAreas = circuit.map((id) => areas[id])
