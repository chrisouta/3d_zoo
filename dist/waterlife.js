// Per-species controls for the animals in waters.js. The distances refer to the
// calibrated animal. Timing is in seconds and angles are in radians.
// A cycle contains a push, a coast and (for ambush hunters) a long lull.
// Rise is in metres. The last two controls are bank and spinal curvature on turns.
const route = (cycle, lull, rise, bank, curve, extras = {}) => ({ cycle, lull, rise, bank, curve, ...extras })
// Tail values specify the longitudinal joint, angular stroke, delay and recoil.
// A fin's anchor is measured from the specimen centre toward the head.
const tail = (joint, sweep, delay, recoil) => [joint, sweep, delay, recoil]
const fin = (anchor, gain, rate, gill) => [anchor, gain, rate, gill]
const still = tail(0, 0, 0, 0)
const quiet = fin(0, 0, 1, 0)
const style = (family, swim, beat, caudal = still, pectoral = quiet, details = {}) => ({
  family,
  swim,
  beat,
  caudal,
  pectoral,
  ...details,
})
// The phase of an imported cycle is derived from distance and the effort curve.
// A few assets contain multiple strokes per loop, hence the separate stroke count.
const rig = (swim, period, gain, pectoral = quiet, extras = {}) =>
  style('rig', swim, 1 / period, still, pectoral, { native: true, gain, ...extras })
const fish = (swim, beat, caudal, pectoral, extras = {}) =>
  style('fish', swim, beat, caudal, pectoral, extras)
// Contact is the vertical correction, in metres, for the local sand relief
// and each specimen’s supporting limbs measured at full extension.
const bed = (family, beat, cycle, contact) =>
  style(family, route(cycle, 0.86, 0, 0, 0), beat, still, quiet, { contact })
const marine = (swim, beat, caudal, pectoral, extras = {}) =>
  style('fluke', swim, beat, caudal, pectoral, extras)
export const swimming = {
  // Reef and seagrass meadow
  reefshark: rig(
    route(10.9, 0.26, 0.33, 0.204, 0.89, { patrol: 0.22 }),
    1.83,
    0.78,
    fin(0.173, 0.072, 0.6, 0.018),
  ),
  seahorse: style('upright', route(9.7, 0.85, 0.047, 0.048, 0, { hover: true }), 0.34),
  tang: fish(
    route(6.7, 0.67, 0.092, 0.183, 0.47, { graze: 0.127 }),
    2.28,
    tail(-0.084, 0.178, 4.91, 0.006),
    fin(0.172, 0.227, 1.31, 0.033),
  ),
  clown: fish(
    route(3.43, 0.88, 0.041, 0.219, 0.46, { hover: true }),
    3.67,
    tail(0.079, 0.167, 4.42, 0.012),
    fin(0.192, 0.26, 1.17, 0.048),
  ),
  turtle: rig(route(13.9, 0.68, 0.39, 0.163, 0.025, { surface: 0.151 }), 3.93, 0.89),
  jelly: style('bell', route(9.1, 0.68, 0.102, 0.127, 0), 0.48),
  butterflyfish: fish(
    route(5.41, 0.84, 0.098, 0.211, 0.32, { graze: 0.245 }),
    2.57,
    tail(-0.116, 0.162, 3.54, 0.005),
    fin(0.103, 0.263, 1.33, 0.034),
    { snout: 0.053 },
  ),
  lunulata: style(
    'lionfish',
    route(8.42, 0.92, 0.055, 0.091, 0.31, { hover: true, ambush: 0.166 }),
    1.12,
    tail(-0.028, 0.168, 4.53, 0.009),
    fin(0.135, 0.138, 0.72, 0.034),
  ),
  flatback: style('rig', route(12.8, 0.66, 0.322, 0.124, 0.015, { surface: 0.116 }), 0.334),
  manta: style('ray', route(13.5, 0.51, 0.622, 0.324, 0.19, { patrol: 0.225 }), 0.27, still, quiet, {
    ray: [0, 0, 0, 0],
  }),
  limulus: bed('horseshoe', 0.72, 13.2, 0.0045),
  leatherback: rig(route(4.5, 0.3, 0.071, 0.188, 0.014, { surface: 0.118 }), 1.293, 0.79),
  blacktip: rig(
    route(8.55, 0.38, 0.236, 0.234, 0.864, { surge: true }),
    1.638,
    1,
    fin(0.18, 0.064, 0.79, 0.021),
  ),
  dugong: marine(
    route(14.86, 0.68, 0.415, 0.12, 0.512, { graze: 0.18 }),
    0.332,
    tail(-0.034, 0.254, 3.83, 0.009),
    fin(0.184, 0.19, 0.624, 0),
    { whale: [0.18, 0.589, 0.394, 0.044] },
  ),
  kemp: rig(route(10.23, 0.56, 0.236, 0.248, 0.021, { graze: 0.19 }), 2.96, 0.955),
  moray: style(
    'ribbon',
    route(9.6, 0.79, 0.137, 0.076, 1.126, { ambush: 0.114 }),
    0.868,
    tail(0.388, 0.063, 8.16, 0.009),
    fin(0, 0, 0, 0.065),
    { jaw: 0.146 },
  ),
  bigsquid: style('cephalopod', route(6.12, 0.76, 0.19, 0.136, 0.282, { surge: true }), 1.02, still, quiet, {
    skirt: [0.145, 0.125, 12.76, 0.11],
  }),
  grouper: fish(
    route(8.74, 0.94, 0.128, 0.089, 0.37, { ambush: 0.248 }),
    1.32,
    tail(-0.043, 0.219, 4.95, 0.005),
    fin(0.17, 0.126, 0.81, 0.032),
    { jaw: 0.403 },
  ),
  saddle: style(
    'puffer',
    route(4.94, 0.76, 0.063, 0.149, 0.271, { graze: 0.19 }),
    2.39,
    tail(-0.167, 0.151, 4.17, 0.006),
    fin(0.124, 0.22, 2.1, 0.043),
  ),
  // Offshore observations
  greatwhite: rig(
    route(13.17, 0.31, 0.567, 0.265, 0.88, { patrol: 0.146 }),
    2.39,
    0.86,
    fin(0.185, 0.047, 0.59, 0.012),
  ),
  dolphin: rig(
    route(8.54, 0.52, 0.936, 0.268, 0.71, { surface: 0.25, surge: true }),
    1.57,
    0.79,
    fin(0.23, 0.084, 0.625, 0),
  ),
  whaleshark: fish(
    route(16.52, 0.184, 0.707, 0.147, 0.832, { surface: 0.066 }),
    0.238,
    tail(0.087, 0.245, 4.81, 0.007),
    fin(0.17, 0.073, 0.472, 0.018),
    { sieve: 1 },
  ),
  orca: marine(
    route(12.83, 0.61, 0.867, 0.242, 0.646, { surface: 0.21, surge: true }),
    0.376,
    tail(0.039, 0.237, 4.43, 0.012),
    fin(0.217, 0.147, 0.63, 0),
    { whale: [0.288, 0.336, 0.083, 0.093] },
  ),
  bluewhale: rig(
    route(22.94, 0.62, 1.527, 0.135, 0.492, { surface: 0.108 }),
    6.74,
    0.656,
    fin(0.143, 0.039, 0.41, 0),
  ),
  rightwhale: rig(
    route(19.45, 0.49, 1.169, 0.138, 0.571, { surface: 0.082 }),
    5.82,
    0.95,
    fin(0.176, 0.081, 0.42, 0),
  ),
  narwhal: marine(
    route(12.08, 0.56, 0.789, 0.173, 0.536, { patrol: 0.125 }),
    0.397,
    tail(-0.091, 0.232, 4.72, 0.009),
    fin(0.022, 0.18, 0.84, 0),
    { whale: [0.17, 0.439, 0, 0.037] },
  ),
  greathead: rig(
    route(11.02, 0.37, 0.571, 0.353, 0.916, { patrol: 0.264 }),
    11.86,
    0.523,
    fin(0.17, 0.062, 0.77, 0.024),
    { beats: 7, scan: 0.073 },
  ),
  porpoise: rig(
    route(6.64, 0.55, 0.437, 0.223, 0.62, { surface: 0.188 }),
    1.236,
    0.845,
    fin(0.21, 0.068, 0.77, 0),
  ),
  mako: rig(
    route(8.38, 0.29, 0.452, 0.279, 0.784, { surge: true }),
    1.792,
    0.903,
    fin(0.16, 0.047, 0.872, 0.016),
  ),
  kingcrab: bed('kingCrab', 0.787, 12.48, -0.0148),
  tigershark: fish(
    route(13.58, 0.44, 0.49, 0.179, 0.867, { patrol: 0.19 }),
    0.447,
    tail(0.127, 0.263, 5.67, 0.011),
    fin(0.184, 0.076, 0.731, 0.021),
  ),
  humpback: marine(
    route(18.9, 0.635, 1.479, 0.343, 0.601, { surface: 0.184 }),
    0.209,
    tail(0.073, 0.21, 4.27, 0.013),
    fin(0.182, 0.208, 0.575, 0),
    { whale: [0.366, 0.73, 0, 0.174] },
  ),
  skipjack: fish(
    route(4.86, 0.27, 0.25, 0.237, 0.481, { surge: true }),
    2.46,
    tail(-0.191, 0.298, 4.17, 0.006),
    fin(0.137, 0.046, 1.56, 0.017),
    { projection: -0.112 },
  ),
  remora: fish(
    route(9.37, 0.64, 0.313, 0.203, 0.756, { patrol: 0.121 }),
    1.134,
    tail(0.161, 0.182, 5.44, 0.004),
    fin(0.238, 0.127, 0.967, 0.023),
  ),
  bluefin: fish(
    route(8.94, 0.246, 0.556, 0.277, 0.398, { patrol: 0.138 }),
    1.017,
    tail(-0.173, 0.331, 3.38, 0.004),
    fin(0.094, 0.057, 1.34, 0.011),
    { projection: -0.186 },
  ),
  // Lakes, rivers and small freshwater windows
  gar: rig(
    route(11.92, 0.88, 0.122, 0.123, 0.68, { ambush: 0.099 }),
    2.293,
    0.95,
    fin(0.135, 0.097, 1.37, 0.024),
  ),
  pumpkinseed: rig(
    route(5.96, 0.851, 0.064, 0.206, 0.28, { graze: 0.23 }),
    1.523,
    0.817,
    fin(0.119, 0.187, 1.38, 0.045),
  ),
  striper: rig(
    route(7.21, 0.372, 0.226, 0.199, 0.714, { surge: true }),
    1.368,
    0.99,
    fin(0.146, 0.109, 1.39, 0.031),
  ),
  painted: rig(route(8.67, 0.771, 0.133, 0.154, 0.018, { surface: 0.16 }), 3.563, 0.799, quiet, { beats: 2 }),
  bass: rig(
    route(7.87, 0.901, 0.142, 0.186, 0.52, { ambush: 0.198 }),
    1.42,
    0.927,
    fin(0.134, 0.122, 1.07, 0.037),
  ),
  bluegill: rig(
    route(5.23, 0.862, 0.091, 0.239, 0.252, { hover: true }),
    1.057,
    0.94,
    fin(0.091, 0.198, 1.57, 0.049),
  ),
  eel: rig(
    route(9.19, 0.727, 0.075, 0.069, 1.173, { graze: 0.09 }),
    1.641,
    0.828,
    fin(0.361, 0.105, 1.331, 0.032),
  ),
  neon: rig(
    route(3.12, 0.824, 0.042, 0.267, 0.564, { surge: true }),
    3.77,
    0.836,
    fin(0.206, 0.117, 1.46, 0.036),
    { beats: 7 },
  ),
  sturgeon: rig(
    route(12.51, 0.624, 0.247, 0.131, 0.824, { graze: 0.192 }),
    2.774,
    0.918,
    fin(0.191, 0.096, 0.76, 0.023),
  ),
  koi: fish(
    route(8.69, 0.795, 0.146, 0.119, 0.695, { graze: 0.217 }),
    1.15,
    tail(0.086, 0.203, 4.36, 0.008),
    fin(0.175, 0.18, 1.17, 0.047),
    { snout: 0.087 },
  ),
  piranha: fish(
    route(5.82, 0.612, 0.074, 0.158, 0.368, { ambush: 0.089 }),
    2.31,
    tail(-0.079, 0.246, 3.47, 0.007),
    fin(0.19, 0.178, 1.48, 0.052),
  ),
  amurcat: fish(
    route(9.12, 0.784, 0.074, 0.072, 0.946, { graze: 0.134 }),
    1.007,
    tail(0.18, 0.196, 6.73, 0.005),
    fin(0.252, 0.168, 0.93, 0.039),
    { whiskers: 0.044 },
  ),
  masu: fish(
    route(6.34, 0.615, 0.134, 0.184, 0.752, { patrol: 0.13 }),
    1.89,
    tail(0.051, 0.226, 5.71, 0.011),
    fin(0.184, 0.142, 1.16, 0.031),
  ),
  ayu: fish(
    route(5.843, 0.668, 0.089, 0.148, 0.749, { graze: 0.24 }),
    2.2,
    tail(0.07, 0.213, 5.06, 0.009),
    fin(0.227, 0.13, 1.22, 0.037),
  ),
  goldfish: rig(
    route(6.39, 0.745, 0.077, 0.158, 0.534, { graze: 0.226 }),
    8.9,
    0.628,
    fin(0.147, 0.12, 1.24, 0.037),
    { beats: 9 },
  ),
  palechub: fish(
    route(4.72, 0.698, 0.058, 0.222, 0.585, { surge: true }),
    2.73,
    tail(0.084, 0.233, 5.67, 0.011),
    fin(0.188, 0.143, 1.34, 0.045),
    { anal: 0.094 },
  ),
  loach: style(
    'ribbon',
    route(5.3, 0.894, 0.08, 0.096, 1.19, { graze: 0.177 }),
    1.49,
    tail(0.336, 0.055, 9.52, 0.006),
    fin(0.237, 0.104, 1.1, 0.036),
    { whiskers: 0.031 },
  ),
  swordtail: fish(
    route(4.45, 0.723, 0.062, 0.198, 0.691, { patrol: 0.163 }),
    2.98,
    tail(0.169, 0.173, 6.0, 0.008),
    fin(0.283, 0.177, 1.58, 0.031),
    { sword: 0.113 },
  ),
  rosefish: fish(
    route(4.62, 0.873, 0.047, 0.215, 0.399, { hover: true }),
    3.52,
    tail(-0.023, 0.203, 4.12, 0.009),
    fin(0.179, 0.169, 1.69, 0.044),
  ),
  crayfish: bed('cray', 0.997, 8.5, -0.0019),
  // Wave tunnel and rock pools
  knifejaw: fish(
    route(7.825, 0.568, 0.187, 0.219, 0.475, { graze: 0.166 }),
    1.644,
    tail(-0.076, 0.259, 4.61, 0.007),
    fin(0.163, 0.167, 1.48, 0.038),
    { snout: 0.042 },
  ),
  aster: bed('seaStar', 0.051, 23.91, -0.0043),
  jplobster: bed('spiny', 0.894, 11.31, -0.0058),
  eagleray: style('ray', route(9.132, 0.344, 0.534, 0.369, 0.315, { patrol: 0.161 }), 0.62, still, quiet, {
    ray: [0.56, 0.312, 1.91, 0.294],
  }),
  balloon: style(
    'puffer',
    route(6.841, 0.8, 0.126, 0.185, 0.189, { hover: true }),
    1.386,
    tail(-0.23, 0.139, 3.8, 0.003),
    fin(0.101, 0.129, 2.54, 0.048),
  ),
  cuttle: style(
    'cephalopod',
    route(4.862, 0.816, 0.061, 0.101, 0.121, { hover: true }),
    1.737,
    still,
    quiet,
    { skirt: [0.265, 0.082, 21.82, 0.093] },
  ),
  clam: bed('bivalve', 0.101, 22.17, -0.004),
  // Continental slope
  goblin: fish(
    route(15.96, 0.724, 0.678, 0.128, 0.827, { ambush: 0.139 }),
    0.311,
    tail(0.15, 0.202, 5.71, 0.005),
    fin(0.17, 0.116, 0.563, 0.032),
    { projection: 0.038 },
  ),
  basking: fish(
    route(17.91, 0.209, 0.783, 0.142, 0.811, { surface: 0.116 }),
    0.249,
    tail(0.076, 0.302, 4.97, 0.008),
    fin(0.122, 0.075, 0.566, 0.028),
    { sieve: 2 },
  ),
  saury: fish(
    route(5.645, 0.36, 0.13, 0.228, 0.717, { surge: true }),
    2.57,
    tail(0.127, 0.167, 6.15, 0.011),
    fin(0.239, 0.083, 1.04, 0.024),
  ),
  stingray: style('ray', route(7.965, 0.708, 0.148, 0.143, 0.243, { graze: 0.082 }), 1.026, still, quiet, {
    ray: [0.241, 0.099, 9.46, 0.066],
  }),
  octopus: bed('octopus', 0.222, 13.31, -0.0117),
  dory: fish(
    route(7.531, 0.915, 0.082, 0.086, 0.238, { ambush: 0.164 }),
    1.46,
    tail(-0.18, 0.19, 4.74, 0.004),
    fin(0.133, 0.161, 1.29, 0.047),
    { snout: 0.154, crest: 0.074 },
  ),
  monkfish: bed('angler', 0.248, 11.17, -0.0105),
}
