import { catalog } from './catalog.js'
import { ranges } from './ranges.js'
import { cases } from './cases.js'
import { waters } from './waters.js'
import { orderedAreas } from './plan.js'
export const stops = { ...ranges, ...cases, ...waters }
export const exhibits = []
export const byId = {}
for (let area of orderedAreas) {
  const items = stops[area.id].map((s, slot) => {
    let exhibit = { zone: area.id, slot, site: s, ...catalog[s.id] }
    exhibits.push(exhibit)
    byId[s.id] = exhibit
    return exhibit
  })
  area.items = items
}
export const routeNames = [
  ['初访森屿', 'First visit', '森と水辺の出会い'],
  ['微小世界', 'Small wonders', '小さな世界'],
  ['从珊瑚到远洋', 'Reef to open ocean', 'サンゴ礁から外洋へ'],
  ['冰岸与森林', 'Ice & evergreen', '氷の岸と針葉樹林'],
  ['沿水寻踪', 'Follow the water', '水辺をたどる'],
  ['漫游全园', 'The full circuit', '園内を一周'],
]
export const routes = [
  [
    'giraffe',
    'kangaroo',
    'lion',
    'eleaf',
    'polar',
    'panda',
    'gorilla',
    'peacock',
    'redeye',
    'giantswallow',
    'eagleray',
    'turtle',
    'whaleshark',
    'bluewhale',
    'octopus',
  ],
  [
    'poison',
    'fringe',
    'gecko',
    'redeye',
    'japanesetree',
    'garden',
    'giantswallow',
    'joro',
    'morpho',
    'mantis',
    'bee',
    'ant',
    'beetle',
    'ladybug',
    'jumping',
    'spider',
  ],
  [
    'eagleray',
    'aster',
    'cuttle',
    'seahorse',
    'clown',
    'tang',
    'jelly',
    'turtle',
    'leatherback',
    'dugong',
    'manta',
    'reefshark',
    'whaleshark',
    'greathead',
    'dolphin',
    'orca',
    'humpback',
    'bluewhale',
  ],
  [
    'moose',
    'ghowl',
    'brown',
    'wolf',
    'redpanda',
    'fox',
    'polar',
    'hare',
    'owl',
    'walrus',
    'seal',
    'emperor',
    'yak',
    'panda',
    'deer',
    'squirrel',
  ],
  [
    'hippo',
    'croc',
    'flamingo',
    'otter',
    'asian',
    'shoveler',
    'tundraswan',
    'alligator',
    'capybara',
    'kingfisher',
    'flying',
    'painted',
    'gar',
    'bluegill',
    'eel',
    'sturgeon',
    'koi',
    'ayu',
    'limulus',
  ],
  exhibits.map((s) => s.id),
]
export const featured = [
  'giraffe',
  'eleaf',
  'lion',
  'gorilla',
  'chameleon',
  'jumping',
  'turtle',
  'whaleshark',
  'emperor',
  'gar',
  'moose',
  'dromedary',
  'kangaroo',
  'panda',
  'deer',
  'asian',
  'peacock',
  'redeye',
  'giantswallow',
  'eagleray',
  'basking',
]
export function measure(size) {
  return size >= 1
    ? +size.toFixed(2) + ' m'
    : size < 0.01
      ? +(size * 1000).toFixed(1) + ' mm'
      : +(size * 100).toFixed(2) + ' cm'
}

// CC0 ground materials and scanned scenery from Poly Haven.
export const scans = [
  'aerial_grass_rock',
  'sparse_grass',
  'sand_02',
  'snow_02',
  'rock_path',
  'bark_brown_02',
  'namaqualand_boulder_02',
  'namaqualand_boulder_06',
  'namaqualand_rocks_01',
  'namaqualand_cliff_02',
  'coast_land_rocks_04',
  'rock_moss_set_01',
  'coastal_cliff_04',
  'dead_tree_trunk_02',
  'dry_branches_medium_01',
  'grass_medium_02',
]
