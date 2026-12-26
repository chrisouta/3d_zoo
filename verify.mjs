import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, readdir, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { areas, orderedAreas } from './dist/plan.js'
import { byId, exhibits, routes, featured, stops, measure, routeNames, scans } from './dist/collection.js'
import { catalog } from './dist/catalog.js'
import { locales, terms } from './dist/words.js'
import { profiles } from './dist/profiles/sizes.js'
import { bounds } from './dist/bounds.js'
import {
  HUB,
  hamlets,
  districtOf,
  circuit,
  code,
  publicId,
  fromId,
  posts,
  junctions,
  frames,
  isGallery,
  isSea,
  isLand,
  paths,
  bridges,
  spurs,
  links,
  walkMetres,
  lane,
  pointOn,
  projection,
  deckLevel,
} from './dist/delta.js'

// The world geometry does not require a WebGL context.
globalThis.matchMedia = () => ({ matches: false })
globalThis.innerWidth = 1366
const { onPath } = await import('./dist/venue.js')
const { station, route } = await import('./dist/navigation.js')
const { point, local, v } = await import('./dist/space.js')
const { fit, dimensions } = await import('./dist/specimen.js')

const file = (path) => new URL('./dist/' + path, import.meta.url)
const metadata = JSON.parse(await readFile(file('credits/models.json'), 'utf8'))
const sameKeys = (x, y) => assert.deepEqual(Object.keys(x).sort(), Object.keys(y).sort())
const near = (x, y, tolerance = 1e-6, label = '') =>
  assert(Math.abs(x - y) <= tolerance, label + ' ' + x + ' differs from ' + y)
const source = (url) => {
  const link = new URL(url)
  assert.equal(link.protocol, 'https:', url)
  return link
}
const exists = async (path) => assert((await stat(file(path))).size > 0, path)
const isString = (s) => typeof s === 'string' && s.trim().length > 0
const three = (a) => assert(Array.isArray(a) && a.length === 3 && a.every(isString), JSON.stringify(a))
const positive = (n) => Number.isFinite(n) && n > 0
function unique(items) {
  const seen = new Set()
  for (const item of items) {
    assert(!seen.has(item), 'Duplicate ' + item)
    seen.add(item)
  }
}
function webp(data, path) {
  assert.equal(data.toString('ascii', 0, 4), 'RIFF', path)
  assert.equal(data.toString('ascii', 8, 12), 'WEBP', path)
  assert.equal(data.readUInt32LE(4) + 8, data.byteLength, path)
}
const image = async (path) => {
  const data = await readFile(file(path))
  if (path.endsWith('.webp')) webp(data, path)
  else if (path.endsWith('.jpg')) {
    assert.equal(data.readUInt16BE(0), 0xffd8, path)
    assert.equal(data.readUInt16BE(data.length - 2), 0xffd9, path)
  } else assert.fail(path)
}

test('200 distinct animals, measurements, field photographs, silhouettes and three languages', async () => {
  assert.equal(exhibits.length, 200)
  sameKeys(catalog, byId)
  sameKeys(byId, profiles)
  unique(exhibits.map((e) => e.id))
  // Count each genus/species pair once even for entries naming a subspecies.
  unique(
    exhibits.map((e) => {
      assert.match(e.latin, /^[A-Z][a-z]+ [a-z]+(?: [a-z]+)?$/, e.id)
      return e.latin.split(' ').slice(0, 2).join(' ')
    }),
  )
  unique(exhibits.map((e) => e.photo.url))
  assert.deepEqual(
    exhibits.map((e) => e.photo.image).sort(),
    (await readdir(file('photos'))).map((name) => 'photos/' + name).sort(),
  )
  assert.deepEqual(locales, ['zh', 'en', 'ja'])
  for (const [name, text] of Object.entries(terms)) {
    if (name === 'tourBody') text.forEach(three)
    else three(text)
  }
  for (const e of exhibits) {
    assert.equal(stops[e.zone][e.slot], e.site)
    assert.equal(areas[e.zone].items[e.slot], e)
    assert.equal(e.site.id, e.id)
    assert.equal(byId[e.id], e)
    assert(isString(e.latin) && isString(e.source) && isString(e.metric), e.id)
    assert(positive(e.size) && e.size <= 35, e.id)
    assert(profiles[e.id].length === 2 && profiles[e.id].every(positive), e.id)
    source(e.url)
    if (e.calibration) source(e.calibration)
    for (const lang of locales)
      for (const key of ['animal', 'guide', 'fact', 'metric', 'ref'])
        assert(isString(e[lang][key]), e.id + ' / ' + lang + ' / ' + key)
    const { author, title, license, licenseUrl, url } = e.photo
    assert([author, title, license].every(isString), e.id)
    assert(['commons.wikimedia.org', 'creativecommons.org'].includes(source(licenseUrl).hostname), e.id)
    const link = source(url)
    assert.equal(link.hostname, 'commons.wikimedia.org')
    assert.match(link.pathname, /^\/wiki\/File:.+/, e.id)
    await Promise.all([e.photo.image, 'views/' + e.id + '.webp', 'profiles/' + e.id + '.webp'].map(image))
  }
  assert.deepEqual(
    [measure(0.0045), measure(0.008), measure(0.6), measure(5.2)],
    ['4.5 mm', '8 mm', '60 cm', '5.2 m'],
  )
})

test('Five districts, 21 habitats, stable visitor centre links and six complete tours', () => {
  assert.equal(hamlets.length, 5)
  assert.equal(areas.length, 21)
  assert.equal(HUB, areas.length)
  assert.equal(frames.length, HUB + 1)
  assert.equal(featured.length, areas.length)
  sameKeys(stops, areas)
  assert.deepEqual(
    orderedAreas.map((a) => a.id),
    circuit,
  )
  assert.deepEqual(
    [...circuit].sort((a, b) => a - b),
    areas.map((a) => a.id),
  )
  assert.deepEqual(
    posts.filter((k) => k !== null).sort(),
    hamlets.map((_, j) => j),
  )
  for (const [k, district] of hamlets.entries()) {
    three(district.name)
    assert(district.ids.includes(district.lead))
    for (const [j, i] of district.ids.entries()) {
      assert.equal(districtOf(i), k)
      assert.equal(code(i), String.fromCharCode(65 + k) + (j + 1))
    }
  }
  assert.equal(code(HUB), 'W')
  for (const i of [...circuit, HUB]) {
    assert.equal(publicId(i), i === HUB ? 13 : i < 12 ? i + 1 : i + 2)
    assert.equal(fromId(publicId(i)), i)
  }
  for (const { id: i, title, guide, start, items, room } of areas) {
    three(title)
    three(guide)
    assert.equal(byId[featured[i]].zone, i)
    assert(start.length === 6 && start.every(Number.isFinite), code(i))
    assert(items.length > 0, code(i))
    assert.equal(isLand(i), room === 'land')
    assert.equal(isGallery(i), room === 'glass')
    assert.equal(isSea(i), room === 'sea')
  }
  for (const [room, count] of Object.entries({ land: 81, glass: 50, sea: 69 }))
    assert.equal(areas.filter((a) => a.room === room).flatMap((a) => a.items).length, count, room)
  assert.equal(routes.length, 6)
  assert.equal(routeNames.length, routes.length)
  assert.equal(terms.tourBody.length, routes.length)
  routeNames.forEach(three)
  for (const r of routes) {
    unique(r)
    assert(r.length > 0 && r.every((key) => Object.hasOwn(byId, key)))
  }
  assert.deepEqual(
    routes.at(-1),
    circuit.flatMap((i) => stops[i].map((e) => e.id)),
  )
  assert.deepEqual(
    routes.at(-1),
    exhibits.map((e) => e.id),
  )
})

// Survey points are [east, south, elevation]. The engine takes eye-level
// Vector3 coordinates in [east, elevation, south] order.
const eye = ([x, z, y]) => v(x, y + 1.65, z)
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const shift = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const endToEnd = [...paths, ...bridges]

test('The four hub exits, regional crossings and return walks form a connected network', () => {
  assert.equal(paths.length, areas.length)
  assert.equal(bridges.length, 11)
  assert.equal(spurs.length, 16)
  assert.equal(links.length, endToEnd.length + spurs.length)
  unique(links.map((l) => l.id))
  for (const l of [...endToEnd, ...spurs]) assert(links.includes(l), l.id)
  assert.deepEqual(
    bridges
      .filter((l) => l.from === 'W')
      .map((l) => l.to)
      .sort(),
    ['A', 'L', 'R', 'U'],
  )
  for (const link of endToEnd) {
    near(distance(link.points[0], junctions[link.from]), 0, 1e-6, link.id)
    near(distance(link.points.at(-1), junctions[link.to]), 0, 1e-6, link.id)
    if (link.zone === HUB) assert(bridges.includes(link))
    else {
      assert.equal(paths[link.zone], link)
      assert.equal(link.from + link.to, frames[link.zone].ends)
    }
  }
  for (const spur of spurs) {
    const [start, end] = spur.fork,
      f = frames[spur.zone]
    assert(start < end && start > -f.h && end < f.h)
    near(distance(spur.points[0], f.world(...lane(f.id, start))), 0)
    near(distance(spur.points.at(-1), f.world(...lane(f.id, end))), 0)
  }
  // Removing a single through trail should still leave a route home.
  for (const closed of endToEnd) {
    const reached = new Set(['W'])
    for (const key of reached)
      for (const l of endToEnd)
        if (l !== closed) {
          if (l.from === key) reached.add(l.to)
          if (l.to === key) reached.add(l.from)
        }
    assert.deepEqual(reached, new Set(Object.keys(junctions)), closed.id)
  }
})

test('Every trail, crossing and side path can be walked at the surveyed elevation', () => {
  let total = 0
  for (const link of links) {
    assert(positive(link.r) && positive(link.length), link.id)
    assert.equal(link.parts.length, link.points.length - 1, link.id)
    let length = 0
    for (const part of link.parts) {
      near(part.at, length)
      length += distance(part.a, part.b)
      const [x, z] = pointOn(link, part.at + part.dist * 0.5)
      near(projection(x, z).dist, 0)
      near(projection(x, z, true).dist, 0)
    }
    near(length, link.length)
    total += length
    const n = Math.ceil(length / 0.15)
    let prev
    for (let k = 0; k <= n; k++) {
      const d = (length * k) / n,
        coords = pointOn(link, d),
        p = eye(coords),
        q = onPath(p)
      near(shift(p, q.position), 0, 1e-6, link.id)
      if (prev) assert(Math.abs(prev.y - q.position.y) < 0.12, link.id + ' at ' + d + ' m')
      prev = q.position
      // Junctions share endpoints and level landings. The rotunda replaces
      // the first metres of the four radial bridges with a common floor.
      if (k > 0 && k < n) {
        assert.equal(q.zone, link.zone, link.id)
        assert.equal(q.path, Math.hypot(p.x, p.z) < 16.78 ? 'W' : link.id, link.id)
      }
      near(q.position.y, 1.65 + deckLevel(link, d, coords[2]), 1e-6, link.id)
      if (link.zone !== HUB) {
        const a = local(link.zone, p)
        near(point(link.zone, a.x, a.y, a.z).distanceTo(p), 0)
        near(distance(frames[link.zone].world(a.x, a.z, a.y - 1.65), coords), 0)
      }
    }
  }
  assert.equal(Math.round(total), walkMetres)
  assert.equal(walkMetres, 3916)
})

test('Routes between all 22 stops and to the 16 side paths stay on the footways', () => {
  // The navigation station is on the centre line. The visitor's initial
  // camera is offset towards the habitat, and must also fit on the path.
  for (const { id: i, start } of areas) {
    const [x, z] = start,
      [, offset, level] = lane(i, x)
    const side = isLand(i) ? offset + Math.max(-2.04, Math.min(2.04, z)) : z
    const p = point(i, x, level + 1.65, side),
      q = onPath(p)
    near(shift(p, q.position), 0, 1e-6, code(i))
    assert.equal(q.zone, i)
  }
  const stations = frames.map((f) => station(f.id))
  for (const [i, a] of stations.entries()) {
    const p = eye(a),
      q = onPath(p)
    assert.equal(q.zone, i)
    near(p.distanceTo(q.position), 0, 0.01, code(i))
    for (const [j, b] of stations.entries()) if (i !== j) checkRoute(a, b)
  }
  for (const spur of spurs) checkRoute(stations[HUB], pointOn(spur, spur.length / 2))
  function checkRoute(a, b) {
    const trip = route(eye(a), b)
    near(distance(trip.get(0), a), 0)
    near(distance(trip.get(trip.length), b), 0)
    assert(positive(trip.length) && trip.length + 1e-6 >= distance(a, b))
    let length = 0
    for (let j = 1; j < trip.points.length; j++) {
      const step = distance(trip.points[j - 1], trip.points[j])
      assert(step < 2, 'Gap in route at ' + trip.points[j])
      const middle = trip.get(length + step / 2)
      near(distance(trip.points[j - 1], middle), step / 2)
      near(projection(middle[0], middle[1]).dist, 0, 0.05)
      const p = eye(middle)
      near(shift(p, onPath(p).position), 0)
      length += step
    }
    near(length, trip.length)
  }
})

// Compare projections on each cabinet's front and side normals. The radial
// arrangement means that sorting the cases by x can miss an intersection.
function clearance(a, b) {
  const axes = [a, b].flatMap(({ face }) => [
    [Math.sin(face), Math.cos(face)],
    [Math.cos(face), -Math.sin(face)],
  ])
  return Math.max(
    ...axes.map(([x, z]) => {
      const radius = (s) => {
        const u = Math.sin(s.face),
          w = Math.cos(s.face)
        return (Math.abs(x * u + z * w) * s.d + Math.abs(x * w - z * u) * s.w) / 2
      }
      return Math.abs((b.x - a.x) * x + (b.z - a.z) * z) - radius(a) - radius(b)
    }),
  )
}

test('Visitors stay outside the habitats and can reach every front pane of 50 radial exhibits', () => {
  for (const { id: i, room, items } of areas) {
    for (const { id, site: s, slot } of items) {
      assert(Math.abs(s.x) < frames[i].h && Math.sign(s.z) === s.side, id)
      for (const [x, z] of [[s.x, s.z], ...(s.herd || [])]) {
        const p = point(i, x, 1.65, z)
        assert(shift(p, onPath(p).position) > 0.5, id)
      }
      if (room === 'sea') {
        assert(
          positive(s.y) &&
            Number.isInteger(s.num) &&
            s.num > 0 &&
            [s.track, s.aspect, s.speed].every((v) => v >= 0 && Number.isFinite(v)),
          id,
        )
        if (s.opt.companion) {
          const other = byId[s.opt.companion]
          assert(other.zone === i && other.site.x === s.x && other.site.side === s.side, id)
        }
      }
      if (room !== 'glass') continue
      assert([s.w, s.h, s.d, s.floor].every(positive), id)
      const [x, z] = s.view,
        radius = s.d / 2 + 2.48
      near(x, s.x + Math.sin(s.face) * radius, 1e-6, id)
      near(z, s.z + Math.cos(s.face) * radius, 1e-6, id)
      const view = eye(frames[i].world(...s.view)),
        q = onPath(view)
      near(q.position.distanceTo(view), 0, 1e-6, id)
      assert.equal(q.zone, i, id)
      for (const other of items.slice(slot + 1))
        assert(clearance(s, other.site) > 0.12, id + ' / ' + other.id)
    }
  }
})

async function glb(path) {
  const buf = await readFile(file(path))
  assert.equal(buf.toString('ascii', 0, 4), 'glTF', path)
  assert.equal(buf.readUInt32LE(4), 2, path)
  assert.equal(buf.readUInt32LE(8), buf.length, path)
  assert.equal(buf.toString('ascii', 16, 20), 'JSON', path)
  const end = 20 + buf.readUInt32LE(12)
  const json = JSON.parse(buf.toString('utf8', 20, end))
  assert.equal(buf.toString('ascii', end + 4, end + 8), 'BIN\0', path)
  const bin = buf.subarray(end + 8)
  assert.equal(buf.readUInt32LE(end), bin.length, path)
  const padding = bin.length - json.buffers[0].byteLength
  assert(padding >= 0 && padding <= 3, path)
  assert(json.scenes[json.scene ?? 0].nodes.length > 0 && json.meshes.length > 0, path)
  for (const mesh of json.meshes) {
    assert(mesh.primitives.length > 0, path)
    for (const primitive of mesh.primitives)
      assert(json.accessors[primitive.attributes.POSITION].count > 0, path)
  }
  for (const e of [...json.buffers, ...(json.images || [])]) assert(!e.uri || e.uri.startsWith('data:'), path)
  // Meshopt views name the decompressed destination and an encoded source.
  for (const view of json.bufferViews) {
    for (const part of [view, view.extensions?.EXT_meshopt_compression])
      if (part) assert((part.byteOffset || 0) + part.byteLength <= json.buffers[part.buffer].byteLength, path)
  }
  for (const texture of json.images || []) {
    const view = json.bufferViews[texture.bufferView]
    const offset = view.byteOffset || 0
    assert.equal(view.buffer, 0, path)
    assert.equal(texture.mimeType, 'image/webp', path)
    webp(bin.subarray(offset, offset + view.byteLength), path)
  }
  return json
}

test('Local models and scans have intact geometry and textures, attribution, clip bounds and metre scales', async () => {
  sameKeys(metadata, bounds)
  assert.deepEqual(
    (await readdir(file('fauna'))).sort(),
    Object.keys(metadata)
      .map((id) => id + '.glb')
      .sort(),
  )
  unique(Object.values(metadata).map((m) => m.uid))
  const licenses = {
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC BY-NC 4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  }
  const coral = ['coralstone', 'coralbranch', 'coralshelf']
  assert.deepEqual(Object.keys(metadata).sort(), [...Object.keys(fit), ...coral].sort())
  for (const [id, m] of Object.entries(metadata)) {
    assert([m.title, m.author, m.license].every(isString) && /^[a-f0-9]{32}$/.test(m.uid), id)
    assert.equal(source(m.url).href, licenses[m.license], id)
    assert.equal(source(m.profile).hostname, 'sketchfab.com', id)
    const gltf = await glb('fauna/' + id + '.glb')
    const embedded = gltf.asset.extras?.license
    if (embedded) {
      const url = embedded.match(/\((https?:\/\/[^)]+)\)/)?.[1]
      assert.equal(url?.replace(/^http:/, 'https:'), m.url, id + ' embedded license')
    }
    assert.equal(bounds[id].length, 1 + (gltf.animations?.length || 0), id)
    for (const [center, size] of bounds[id]) {
      assert(center.length === 3 && center.every(Number.isFinite), id)
      assert(size.length === 3 && size.every(positive), id)
    }
    if (coral.includes(id)) continue
    const [rotation, axis, fraction] = fit[id],
      e = byId[id],
      size = e?.size || 1
    assert(Number.isFinite(rotation) && ['x', 'y', 'z'].includes(axis), id)
    const { k, w, d, h, rest, act } = dimensions(id, size, e?.site.opt.clip)
    assert([k, w, d, h, fraction].every(positive), id)
    near(rest['xyz'.indexOf(axis)] * fraction * k, size, 1e-6, id)
    assert(Number.isInteger(act) && act >= -1 && act + 1 < bounds[id].length, id)
  }
  const models = await readdir(file('scans'))
  for (const name of models) {
    assert(scans.includes(name.replace(/\.glb$/, '')), name)
    await glb('scans/' + name)
  }
  for (const name of scans) if (!models.includes(name + '.glb')) await image('materials/' + name + '.jpg')
})

test('Every animal and herd member resolves to a calibrated model or a local anatomy generator', async () => {
  const generators = {
    python: ['reptiles', 'python'],
    gecko: ['reptiles', 'gecko'],
    morpho: ['insects', 'morpho'],
    walrus: ['odobenus', 'odobenus'],
    jelly: ['medusa', 'medusa'],
    ant: ['atta', 'leafcutter'],
    jumping: ['salticid', 'jumpingSpider'],
    fringe: ['fringed', 'fringedLeafFrog'],
    redeye: ['emerald', 'redEye'],
    garden: ['helix', 'gardenSnail'],
  }
  for (const [id, [name, fn]] of Object.entries(generators)) {
    assert(byId[id] && !fit[id], id)
    const mod = await import(file(name + '.js'))
    assert.equal(typeof mod[fn], 'function', id)
  }
  const required = new Set()
  for (const a of exhibits) {
    if (!generators[a.id]) required.add(a.id)
    for (const [x, z, yaw, scale, model, opts] of a.site.herd || []) {
      assert([x, z, yaw].every(Number.isFinite) && positive(scale), a.id)
      const name = model || a.id
      if (generators[name]) continue
      required.add(name)
      assert(positive(dimensions(name, a.size * scale, opts?.clip).h), name)
    }
  }
  assert.deepEqual(required, new Set(Object.keys(fit)))
})

test('Modules, scene thumbnails, audio and packaged assets', async () => {
  for (const path of [
    'index.html',
    'guidebook.html',
    'style.css',
    'book.css',
    'assets/emblem.svg',
    'plants/plants.bin',
    'lib/loaders.js',
    'lib/codec.js',
    'assets/OFL.txt',
    'credits/meridian-MIT.txt',
    'three-LICENSE.txt',
    'lucide-LICENSE.txt',
    'credits/meshoptimizer.txt',
    'credits/ez-tree-MIT.txt',
  ])
    await exists(path)
  for (const name of ['grove', 'grass', 'water', 'lake', 'shore']) await exists('sound/' + name + '.mp3')
  for (const name of ['arrival', 'arrival-mobile', ...frames.map((f) => 'zone-' + f.id)])
    await image('views/' + name + '.webp')
  for (const name of await readdir(file(''))) {
    if (name.endsWith('.js') && !name.startsWith('three.')) {
      execFileSync(process.execPath, ['--check', fileURLToPath(file(name))])
      const body = await readFile(file(name), 'utf8')
      for (const [, path] of body.matchAll(/(?:from\s+|import\s*\(\s*)['"]\.\/([^'"]+)/g)) await exists(path)
    }
    if (name.endsWith('.css')) {
      for (const [, path] of (await readFile(file(name), 'utf8')).matchAll(/url\(['"]?([^)'"\s]+)/g))
        await exists(path)
    }
  }
})

test('Reconstructed animals keep their own forms and a complete model log', async () => {
  for (const [fileName, entry] of [
    ['ailurus', 'ailurus'],
    ['struthio', 'struthio'],
    ['penguins', 'penguinColony'],
    ['owls', 'strigidae'],
  ])
    assert.equal(typeof (await import(file(fileName + '.js')))[entry], 'function')
  const log = await readFile(new URL('./MODELS.md', import.meta.url), 'utf8')
  const registered = Array.from(log.matchAll(/#animal\/([a-z0-9]+)/g), (m) => m[1])
  assert.equal(registered.length, exhibits.length)
  assert.deepEqual(new Set(registered), new Set(exhibits.map((e) => e.id)))
})

test('Four den galleries, six counters and a field station in each habitat', async () => {
  const { dens, denIn, concessions, items, features, doorSites, counterIn, localCounter, screenSite } =
    await import('./dist/stops.js')
  const { portalGap } = await import('./dist/den-portal.js')
  assert.equal(dens.length, 4)
  assert.equal(concessions.length, 6)
  assert.equal(features.length, areas.length)
  const homes = new Set()
  for (const id of dens) {
    const zone = byId[id].zone
    assert.equal(denIn(zone), id)
    homes.add(zone)
    const path = paths[zone],
      side = doorSites[zone][1]
    assert.equal(path.points.filter((_, k) => portalGap(path, side, k)).length, 1)
    for (let j = 0; j < 3; j++) await image('views/den-' + id + '-' + j + '.webp')
  }
  assert.equal(homes.size, 4)
  for (const c of concessions) {
    three(c.names)
    assert.equal(items[c.type].length, 3)
    items[c.type].forEach(three)
    assert.equal(counterIn(c.zone), c.key)
    const {
      view: [x, z, y],
    } = localCounter(c)
    const target = point(c.zone, x, y + 1.65, z)
    assert(onPath(target).position.distanceTo(target) < 0.09)
    const front = onPath(v(c.x + 0.35 * c.c, 1.65 + c.y, c.z + 0.35 * c.s)).position
    assert(Math.hypot(front.x - c.x, front.z - c.z) > 1.4)
  }
  for (const i of circuit) {
    assert.equal(byId[features[i]].zone, i)
    const screen = screenSite(i)
    const [x, z, height] = screen.view
    assert(
      Math.abs(x) < frames[i].h && [x, z, height, screen.x, screen.z, screen.angle].every(Number.isFinite),
    )
  }
})
