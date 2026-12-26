// Depth is measured from the local window. The offshore station is a virtual
// observatory. It is kept separate from the shallow aquarium habitats.
const school = (id, x, y, z, track, aspect, speed, num = 1, opt = {}) => ({
  id,
  x,
  y,
  z,
  track,
  aspect,
  speed,
  num,
  side: Math.sign(z),
  opt,
})
export const waters = {
  6: [
    school('reefshark', -23, 2.7, -7.4, 5, 1.97, 0.47, 2),
    school('seahorse', -24, 1.43, 3.64, 0.12, 0.09, 0.023, 4, { little: true }),
    school('tang', -15, 1.62, -4.67, 1.13, 0.54, 0.163, 11),
    school('clown', -14.4, 1.316, 3.5, 0.171, 0.096, 0.061, 6, { little: true }),
    school('turtle', -6, 2.25, -6.75, 3.33, 1.59, 0.28, 1),
    school('jelly', -4.8, 1.61, 3.96, 0.42, 0.32, 0.052, 14, { little: true }),
    school('butterflyfish', 3.3, 1.6, -4.77, 1.37, 0.65, 0.131, 8),
    school('lunulata', 4.8, 1.44, 3.79, 0.29, 0.161, 0.064, 2, { little: true }),
    school('flatback', 6.9, 2.36, -6.58, 2.31, 1.44, 0.277),
    school('manta', 13.83, 3.86, -10.16, 5.14, 2.46, 0.61, 1, { brightness: 2.58 }),
    school('limulus', 14.4, 1.029, 3.94, 0, 0, 0, 1, { little: true, bottom: true, brightness: 1.42 }),
    school('leatherback', 24, 1.48, 3.67, 0.44, 0.26, 0.071, 1, { little: true }),
    school('blacktip', 24.2, 2.948, -7.57, 4.41, 2.56, 0.548, 3),
  ],
  7: [
    school('greatwhite', -21.57, 4.012, -10.54, 6.3, 4.32, 0.81, 1),
    school('dolphin', -22.04, 2.88, 10.51, 5.72, 4.1, 1.17, 3),
    school('whaleshark', -6.5, 2.42, -20.603, 9.3, 5.45, 0.91, 1),
    school('orca', -9.42, 4.467, 15.72, 6.37, 4.41, 1.057, 2),
    school('bluewhale', 1.9, 7.85, -36.52, 13.07, 8.13, 1.142, 1),
    school('rightwhale', 0.847, 2.276, 29.514, 7.74, 6.28, 1.13, 1),
    school('narwhal', 23.33, 4.94, 19.4, 4.16, 3.014, 0.835, 1),
    school('greathead', 14.69, 5.827, -13.636, 5.82, 4.34, 0.74, 2, { brightness: 2.13 }),
    school('porpoise', 15.91, 1.58, 7.17, 4.186, 2.348, 0.916, 3, { brightness: 2.82 }),
    school('mako', 25.27, 1.77, -8.59, 4.67, 2.93, 0.86, 1),
    school('kingcrab', 28.96, 1.041, 4.122, 0, 0, 0, 1, { little: true, bottom: true, brightness: 1.94 }),
  ],
  9: [
    school('gar', -22.83, 1.965, -5.36, 2.68, 1.25, 0.23, 2),
    school('pumpkinseed', -24, 1.527, 3.83, 0.42, 0.27, 0.073, 7, { little: true, brightness: 1.56 }),
    school('striper', -11.56, 1.545, -5.282, 2.65, 0.95, 0.31, 6),
    school('painted', -14.4, 1.51, 3.88, 0.54, 0.43, 0.087, 2, { little: true }),
    school('bass', -1, 1.75, -4.758, 1.75, 0.81, 0.173, 4),
    school('bluegill', -4.8, 1.52, 3.79, 0.516, 0.25, 0.082, 5, { little: true }),
    school('eel', 8.76, 1.02, -4.425, 0.93, 0.62, 0.075, 2, { brightness: 2.23 }),
    school('neon', 4.8, 1.433, 3.81, 0.416, 0.178, 0.053, 22, { little: true }),
    school('sturgeon', 14.4, 1.41, -6.82, 2.91, 1.06, 0.291),
    school('koi', 23.4, 1.391, -5.871, 2.764, 1.541, 0.322, 14),
  ],
}
// Some glazed bays share a habitat. Individuals following different circuits
// in the same bay keep their own measurement, label and observation camera.
const pinch = (id, x, spec = {}) =>
  school(
    id,
    x,
    spec.bottom ? 1.032 : 1.56,
    3.943,
    spec.bottom ? 0 : 0.51,
    spec.bottom ? 0 : 0.265,
    spec.bottom ? 0 : 0.087,
    spec.count || 1,
    { ...spec, little: true },
  )
const settle = (id, x, options = {}) => ({
  ...pinch(id, x, { bottom: true, ...options }),
  ...(id === 'crayfish' ? { y: 0.681 } : id === 'octopus' ? { z: 4.14 } : {}),
})
waters[9].push(
  school('piranha', -28.26, 0.849, -6.31, 1.53, 0.991, 0.327, 6),
  school('amurcat', -15.71, 0.789, -4.83, 2.017, 0.482, 0.154, 2),
  school('masu', -7.83, 2.434, -5.562, 2.098, 0.716, 0.292, 4),
  school('ayu', -6.65, 1.268, -5.18, 1.847, 0.6, 0.25, 7),
  school('goldfish', 28.134, 0.992, -4.891, 1.562, 0.62, 0.151, 5, { brightness: 1.43 }),
  pinch('palechub', 14.4, { count: 7 }),
  school('loach', 14.4, 1.194, 4.181, 0.834, 0.278, 0.096, 2, {
    little: true,
    companion: 'palechub',
    label: 1.43,
  }),
  pinch('swordtail', 24, { count: 7 }),
  school('rosefish', 24, 2.381, 4.166, 0.626, 0.266, 0.12, 9, {
    little: true,
    companion: 'swordtail',
    label: 1.44,
  }),
  settle('crayfish', -4.8, { companion: 'bluegill', label: 1.36, brightness: 1.33 }),
)
waters[6].push(
  school('dugong', -11.8, 1.992, -9.37, 5.537, 2.647, 0.468, 1),
  school('kemp', 18.506, 1.683, -5.34, 2.461, 0.946, 0.236),
  school('moray', -28.59, 1.106, -4.573, 1.22, 0.681, 0.125, 1, { brightness: 1.71 }),
  school('bigsquid', 0.72, 2.961, -5.719, 1.881, 1.12, 0.137, 3),
  school('grouper', 10.622, 1.623, -4.774, 1.247, 0.422, 0.15, 2),
  school('saddle', -24, 2.449, 4.189, 0.796, 0.286, 0.088, 5, {
    little: true,
    companion: 'seahorse',
    label: 1.46,
  }),
)
waters[7].push(
  school('tigershark', -14.44, 1.429, -7.63, 5.21, 1.44, 1.064),
  school('humpback', 11.248, 8.669, 35.481, 9.637, 6.122, 1.33, 1),
  school('skipjack', -27.119, 5.704, 8.44, 3.994, 2.12, 1.324, 10),
  school('remora', 3.895, 1.126, -7.645, 4.011, 1.735, 0.505, 2),
  school('bluefin', 8.065, 2.903, -9.314, 6.192, 3.601, 1.023, 5),
)
waters[19] = [
  school('knifejaw', -19.223, 1.995, -6.555, 5.616, 2.164, 0.412, 9),
  settle('aster', -24, { angle: 0.761 }),
  settle('jplobster', -16.4, { brightness: 1.583 }),
  school('eagleray', -6.281, 5.691, -3.57, 7.72, 7.291, 1.413, 3, {
    vault: true,
    brightness: 1.65,
  }),
  school('balloon', 7.404, 1.741, -4.741, 2.722, 1.03, 0.157, 2),
  school('cuttle', 16.29, 1.687, 3.996, 0.72, 0.214, 0.131, 2, { little: true }),
  settle('clam', 25.32, { angle: 0.316 }),
]
waters[20] = [
  school('goblin', -19.284, 1.945, -9.883, 4.874, 3.942, 0.641, 1, { brightness: 1.789 }),
  school('basking', -5.277, 4.368, -14.629, 9.047, 5.116, 0.957, 1, { brightness: 1.63 }),
  school('saury', 5.56, 1.656, -5.476, 4.536, 1.016, 0.758, 20),
  school('stingray', 20.7, 1.889, -6.331, 5.21, 1.639, 0.617, 1),
  settle('octopus', -19.33, { angle: -1.02, brightness: 1.38 }),
  pinch('dory', 0, { count: 3, brightness: 1.561 }),
  settle('monkfish', 19.3, { angle: 1.35, brightness: 1.885 }),
]
