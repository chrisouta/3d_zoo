// The first placement of a species is its measured individual. Herd members
// share one geometry and texture set, with independent poses and animation phases.
const land = (id, x, z, yaw, opt = {}, herd = []) => ({ id, x, z, yaw, side: -1, opt, herd })
export const ranges = {
  0: [
    land('buffalo', -28, -10, 43, { brightness: 3.12 }, [
      [-29, -15, -31, 0.91],
      [-25.6, -14.7, -60, 0.85],
    ]),
    land('gazelle', -19, -8.1, -52, {}, [
      [-16.65, -10.8, 53, 0.89],
      [-19.8, -11.7, 21, 0.92],
      [-16.2, -8.3, -21, 0.72],
    ]),
    land('giraffe', -8.2, -10.9, 46, { brightness: 1.15 }, [
      [-14.14, -17.68, -54, 0.858, 'giraffe2', { phase: 0.16, clip: 0, speed: 0.62 }],
      [-3.65, -19.77, 43, 0.747, 'giraffe2', { phase: 0.31, clip: 2, speed: 0.73 }],
    ]),
    land('zebra', -1.43, -9, -62, {}, [
      [-2.7, -13, 33, 0.88],
      [-0.94, -15.9, 59, 1.01],
      [2.15, -7.61, -24, 0.84],
    ]),
    land('rhino', 16.7, -7.35, -71, { brightness: 1.12 }, [[21, -16, -38, 0.91]]),
    land('wildebeest', 27, -9.3, -52, {}, [
      [26, -13.6, 58, 0.89],
      [30.4, -14, -21, 0.96],
      [31, -10.3, -26, 0.68],
    ]),
  ],
  1: [
    land('eleaf', -22, -10, 28, { speed: 0.76, brightness: 1.15 }, [
      [-14.9, -14, -53, 0.91, 'female'],
      [-27.6, -15, 67, 0.87, 'eleaf', { speed: 0.55 }],
      [-25.6, -8, 70, 0.46, 'calf'],
      [-17.8, -9, -29, 0.53, 'calf'],
    ]),
    land('hippo', -0.42, -8.11, -54, { brightness: 1.18 }, [
      [4.7, -12.7, -75, 0.96, 'hippo2'],
      [-4.1, -14, 33, 0.79, 'hippo2'],
    ]),
    land('croc', 20.4, -6.9, -72, { motion: 'crawl', speed: 0.76 }, [
      [14.27, -15.76, 39, 0.87],
      [22.69, -17.75, 47, 0.74],
    ]),
  ],
  2: [
    land('lion', -25.25, -8.5, 53, { brightness: 1.18 }, [
      [-21.8, -11.67, -42, 0.92, 'lioness'],
      [-26.1, -14.77, 31, 0.56, 'cub'],
    ]),
    land('hyena', -16.68, -7.12, 39, { brightness: 1.4 }, [[-16.71, -10.62, -26, 0.914]]),
    land('cheetah', -6.51, -7.6, -62, {}, [[-6.2, -11.03, 34, 0.95]]),
    land('leopard', 8, -7.77, 47, { brightness: 1.06 }, [
      [5.23, -12.45, 56, 0.88, 'leopardrest', { speed: 0.54 }],
    ]),
    land('tiger', 24.8, -8.2, -74, { brightness: 1.17 }),
  ],
  3: [
    land('gorilla', -24, -6.94, 35, { brightness: 1.968 }, [
      [-26.25, -10.63, -40, 0.88, 'ape'],
      [-21.7, -9.5, -32, 0.62, 'gorilla'],
    ]),
    land('macaw', -17.6, -6.3, -44, { perch: 2.16, perchAt: 0.337, noBase: true }, [
      [-18.65, -6.3, 35, 0.92, 'macaw', { perch: 2.16, perchAt: 0.333, noBase: true }],
    ]),
    land('lemur', -9.1, -6.48, 42, { brightness: 1.09 }, [
      [-8.1, -7.12, -56, 0.93],
      [-11.7, -7.22, 34, 1.04],
    ]),
    land('sloth', -4.2, -6.7, -27, { perch: 2.36, perchAt: 0.418, noBase: true, motion: 'sleep' }),
    land('macaque', 1.77, -7.43, -29, { brightness: 1.11 }, [[3.021, -8.5, 27, 0.69]]),
    land('capybara', 8.4, -7.1, 53, { phase: 0.34, speed: 0.72 }, [
      [6.7, -8.53, 27, 0.83],
      [10.72, -8.7, -52, 0.89],
      [9.8, -7.4, -8, 0.68],
    ]),
    land('toucan', 11.73, -6.38, -58, { flight: [2.7, -8.72, 2.64, 2.53, 2.9], noBase: true, speed: 1.15 }),
    land('jaguar', 23, -7.5, 48, { brightness: 1.09, phase: 0.46, speed: 0.84 }),
  ],
  8: [
    land('polar', -24, -7.52, 39, {
      walk: [2.77, 1.978, 0.472],
      start: -0.85,
      phase: 0.235,
      speed: 0.51,
      brightness: 0.97,
    }),
    land('owl', -16.3, -6.7, -22, { perch: 1.019, perchAt: 0.003, noBase: true, motion: 'bird' }),
    land('walrus', -6.72, -7.99, 28, { brightness: 1.07 }, [
      [-7.5, -12.2, -68, 0.894],
      [-4.21, -10.6, -54, 0.79],
    ]),
    {
      ...land('afpeng', -20.56, 7.35, 151, { brightness: 1.21 }, [
        [-21.5, 8.2, 134, 0.98],
        [-19.5, 7.95, 196, 0.92],
        [-23.2, 9.1, 98, 0.947],
        [-20.7, 9.66, -113, 0.91],
        [-22, 9.41, 184, 0.837],
      ]),
      side: 1,
    },
    land('seal', 6.29, -7.03, -49, { brightness: 1.21, clip: 0, speed: 0.128 }, [
      [4.65, -7.756, 37, 0.92],
      [7.948, -8, 25, 0.88],
      [6.8, -9.4, 112, 0.61],
    ]),
    {
      ...land('littlepeng', 18.12, 6.94, 209, { brightness: 1.09 }, [
        [17.53, 6.7, 116, 1.03],
        [17.62, 7.68, 167, 0.9],
        [18.85, 7.13, 224, 0.91],
        [19.3, 8.3, 111, 0.92],
        [19.8, 6.84, 163, 1.08],
      ]),
      side: 1,
    },
    land('emperor', 22.47, -6.38, -36, { brightness: 1.15 }, [
      [21.21, -6.8, 27, 1.01],
      [20.28, -6.44, 31, 0.53, 'chick', { phase: 0.7, walk: [0.58, 0.42, 0.17], speed: 0.62 }],
      [24.8, -7.65, 65, 0.96],
      [25.6, -7.44, -14, 0.98],
      [26.35, -6.92, -124, 0.61, 'chick', { clip: 0 }],
    ]),
  ],
  10: [
    land('moose', -25, -9.24, -66, { brightness: 2.54 }),
    land('ghowl', -17.5, -6.9, -25, { perch: 1.6, perchAt: 0.045, noBase: true }),
    land('brown', -7, -8.3, 126, { brightness: 1.53 }, [[-11.8, -12.2, 18, 0.79]]),
    land('wolf', 7.5, -7.7, 44, { brightness: 1.13 }, [
      [11.42, -10.5, -50, 1.06],
      [9.26, -8.6, 34, 0.97, 'wolfrest', { speed: 0.7 }],
    ]),
    land('otter', 15.31, -6.52, 146, { brightness: 1.82, noBase: true }, [[14.31, -7.81, -128, 0.74]]),
    land('redpanda', 22.2, -7.45, 43, { phase: 0.39, speed: 0.67, brightness: 1.23 }),
    land('fox', 28.27, -7.2, -39, { clip: 0, pingpong: true, phase: 0.12, speed: 0.778, brightness: 1.13 }),
  ],
  11: [
    land('dromedary', -26.7, -8.1, 57, {}, [
      [-22.95, -12.2, -38, 0.96],
      [-25.2, -12.3, 62, 0.55, 'dc'],
    ]),
    land('bison', -13.45, -8.93, -119, { speed: 0.5 }, [
      [-19, -14, 68, 0.86],
      [-10.6, -13.4, -26, 1.04],
    ]),
    land('hog', -2.5, -7.65, -43, { brightness: 1.28 }, [
      [-4.8, -9.26, 39, 0.76],
      [-6.3, -10.3, 42, 0.93],
    ]),
    land('flamingo', 15.9, -6.86, -44, { brightness: 0.96 }, [
      [14.1, -7.7, 32, 0.89],
      [17.4, -6.73, 86, 0.94],
      [18.66, -7, 49, 0.97],
      [20.6, -7.46, -80, 1.01],
    ]),
    land('eagle', 21.81, -8.79, -37, { flight: [5.94, -10.74, 3.8, 8.72, 5.54], noBase: true }),
  ],
}

const population = {
  kangaroo: [-38, {}],
  wombat: [
    30,
    {
      brightness: 1.33,
    },
  ],
  quoll: [-41, {}],
  tasmanian: [
    35,
    {
      brightness: 0.65,
    },
  ],
  cassowary: [
    -39,
    {
      brightness: 1.09,
    },
  ],
  emu: [34, {}],
  kookaburra: [
    -43,
    {
      perch: 1.79,
      perchAt: 0.117,
      noBase: true,
      brightness: 1.08,
    },
  ],
  cockatoo: [
    42,
    {
      perch: 2.13,
      perchAt: 0.041,
      noBase: true,
    },
  ],
  panda: [
    -38,
    {
      brightness: 0.98,
    },
  ],
  yak: [
    38,
    {
      brightness: 1.52,
    },
  ],
  asian: [
    -32,
    {
      brightness: 0.79,
    },
  ],
  peacock: [
    57,
    {
      brightness: 1.12,
    },
  ],
  roller: [
    44,
    {
      perch: 1.97,
      perchAt: 0.088,
      noBase: true,
      brightness: 1.45,
    },
  ],
  kingfisher: [
    -42,
    {
      perch: 1.45,
      perchAt: 0.012,
      noBase: true,
      brightness: 1.64,
    },
  ],
  ostrich: [
    -37,
    {
      brightness: 1.04,
    },
  ],
  meerkat: [28, {}],
  deer: [-41, {}],
  raccoon: [
    25,
    {
      brightness: 1.16,
    },
  ],
  badger: [37, {}],
  bobcat: [-57, {}],
  armadillo: [
    39,
    {
      brightness: 1.1,
    },
  ],
  hare: [
    34,
    {
      brightness: 1.08,
    },
  ],
  squirrel: [
    -31,
    {
      brightness: 1.64,
    },
  ],
  woodpecker: [
    42,
    {
      perch: 1.83,
      perchAt: 0.026,
      noBase: true,
      brightness: 1.34,
    },
  ],
  turkeyvulture: [
    -38,
    {
      perch: 1.58,
      perchAt: 0.018,
      noBase: true,
      brightness: 1.3,
    },
  ],
  goose: [
    39,
    {
      brightness: 1.28,
    },
  ],
  redhead: [
    -37,
    {
      brightness: 1.3,
    },
  ],
  shelduck: [
    26,
    {
      noBase: true,
      brightness: 1.1,
    },
  ],
  tundraswan: [
    27,
    {
      brightness: 1.04,
    },
  ],
  alligator: [
    -43,
    {
      brightness: 1.31,
    },
  ],
  shoveler: [
    -39,
    {
      brightness: 1.23,
    },
  ],
  ferret: [
    -42,
    {
      brightness: 1.24,
    },
  ],
  rabbit: [
    35,
    {
      brightness: 1.22,
    },
  ],
  sheep: [
    -39,
    {
      brightness: 0.99,
    },
  ],
  donkey: [
    38,
    {
      brightness: 1.35,
    },
  ],
  goat: [
    -30,
    {
      brightness: 0.96,
    },
  ],
  quail: [25, {}],
  barnowl: [
    -31,
    {
      perch: 2.22,
      perchAt: 0.019,
      noBase: true,
      brightness: 1.18,
    },
  ],
  raven: [
    33,
    {
      perch: 2.16,
      perchAt: 0.015,
      noBase: true,
      brightness: 1.28,
    },
  ],
  goldeneagle: [
    39,
    {
      perch: 1.47,
      perchAt: 0.037,
      noBase: true,
      brightness: 1.06,
    },
  ],
}
// The south-facing terrace of a field is reached by a separate raised path.
// Measured individuals are interleaved with the family and breeding groups.
function family(id, x, z, members = [], overrides = {}) {
  if (!population[id]) return null
  const [yaw, opt] = population[id],
    side = z > 0 ? 1 : -1
  return { ...land(id, x, z, yaw + (side > 0 ? 180 : 0), { ...opt, ...overrides }, members), side }
}
ranges[0].push(
  family('ostrich', 8.41, 19.71, [
    [11, 21.74, 154, 0.92],
    [12.58, 19.2, -167, 0.761],
  ]),
  family('meerkat', -6.07, 19.47, [
    [-5.24, 20, -181, 0.916],
    [-7.31, 19.97, 168, 0.818],
    [-7.75, 21.2, 118, 0.951],
  ]),
)
ranges[8].splice(1, 0, family('hare', -30.95, -6.62, [[-31.42, -7.83, -53, 0.84]]))
ranges[12] = [
  family('emu', -23, -10.28),
  family('kookaburra', -15.04, -5.71),
  family('kangaroo', -9.3, -9.43, [
    [-13.774, -12.45, 53, 0.849],
    [-8.85, -14.03, 32, 0.968],
    [-6.2, -12.61, -38, 0.71],
  ]),
  family('wombat', -2.03, -6.49, [[1.85, -9.66, -54, 0.826]]),
  family('cockatoo', 5.62, -5.78),
  family('cassowary', 14.33, -12.66),
  family('tasmanian', 9.32, 17.456, [[12.071, 18.701, 153, 0.786]]),
  family('quoll', -9.441, 17.68),
]
ranges[13] = [
  family('yak', -25.31, -10.73, [
    [-23.127, -13.6, -31, 0.97],
    [-20, -12.91, 25, 0.652],
  ]),
  family('panda', -8.38, -8.539, [[-6.324, -11.745, 41, 0.691]]),
  family('sheep', 8.83, -10.41, [
    [6.34, -13, -52, 0.89],
    [7.42, -9.24, 63, 0.72],
    [12.46, -11.6, 33, 0.77],
    [10.46, -13.26, -31, 0.927],
  ]),
  family('goat', 16.26, -6.45, [
    [16.11, -9.02, 42, 0.832],
    [14.57, -11.33, -51, 0.991],
  ]),
  family('donkey', 28.63, -11.332, [[26.76, -14.41, -37, 0.807]]),
  family('ferret', -17.44, 7.54),
  family('rabbit', 14.41, 6.79, [
    [15.25, 7.37, 158, 0.928],
    [13.4, 7.96, -96, 0.74],
  ]),
]
ranges[14] = [
  family('deer', -22.31, -9.21, [
    [-18.75, -12.6, 24, 0.914],
    [-24.02, -12.94, 52, 0.86],
  ]),
  family('squirrel', -15.77, -5.71),
  family('raccoon', -6.72, -6.76, [[-8.07, -8.04, -33, 0.84]]),
  family('bobcat', 13.45, -9.37),
  family('badger', 25.37, -8.9),
  family('armadillo', 14.96, 18.36),
  family('quail', -8.76, 18.62, [
    [-9.76, 19.2, 152, 0.941],
    [-8.24, 19.43, 183, 0.916],
  ]),
]
ranges[15] = [
  family('asian', -21.72, -10.1, [
    [-25.66, -14.62, 45, 0.796],
    [-17.2, -13.322, -35, 0.912],
  ]),
  family('tundraswan', 7.6, -8.62, [[10.13, -9.27, -49, 0.949]]),
  family('redhead', 16.355, -6.9, [
    [15.17, -7.174, 47, 0.94],
    [16.094, -7.671, -56, 0.946],
  ]),
  family('goose', 23.02, -9.81, [
    [22.06, -9.34, -44, 0.949],
    [23.55, -10.74, 27, 0.846],
  ]),
  family('shoveler', 11.4, 16.12, [
    [12.127, 16.567, 166, 0.894],
    [10.936, 16.91, -164, 0.843],
  ]),
  family('alligator', -12.03, 19.4),
  family('shelduck', 14.66, -12.87, [], { flight: [8.771, -14.671, 4.452, 3.107, 5.64] }),
]
ranges[16] = [
  family('raven', -26.38, -7.78),
  family('roller', -19.364, -5.472),
  family('peacock', -7.644, -8.24),
  family('kingfisher', 13.35, -5.87),
  family('woodpecker', 21.2, -8.61),
  family('turkeyvulture', 29.21, -9.25),
  family('barnowl', 12.038, 18.6),
  family('goldeneagle', -4.94, 18.014),
]
for (let i of Object.keys(ranges)) ranges[i] = ranges[i].filter(Boolean)
