# Wild Isle Zoo

**[Visit the zoo](https://chrisouta.github.io/3d_zoo/?lang=en)** · [Park map](https://chrisouta.github.io/3d_zoo/?lang=en&map) · [Printable field guide](https://chrisouta.github.io/3d_zoo/guidebook.html?lang=en) · [Simplified Chinese](https://chrisouta.github.io/3d_zoo/?lang=zh) · [Japanese](https://chrisouta.github.io/3d_zoo/?lang=ja)

Wild Isle Zoo is a walkable 3D zoo built with Three.js. Explore **200 species across 21 habitats** in your browser, from the treetops of Cloud Forest to the underwater tunnel at Tidal Shores.

[![Two visitors watch giraffes and zebras from the African Savanna boardwalk in Wild Isle Zoo](docs/african-savanna.jpg)](https://chrisouta.github.io/3d_zoo/?lang=en#zone/1)

## Run locally

Use **Node.js 20+** with **npm**. The repository includes all runtime dependencies and assets. You can skip `npm install` and start the server directly.

```sh
git clone https://github.com/chrisouta/3d_zoo
cd 3d_zoo
npm start
```

Open [http://127.0.0.1:4173/?lang=en](http://127.0.0.1:4173/?lang=en). For a different port, run `npm start -- --port 8080`.

The 3D view requires WebGL 2. Try [low graphics settings](https://chrisouta.github.io/3d_zoo/?lang=en&quality=low) on slower devices. The [still-image tour](https://chrisouta.github.io/3d_zoo/?lang=en&stills) also works without WebGL.

## Explore the park

| [Meerkat burrow](https://chrisouta.github.io/3d_zoo/?lang=en#entrance/meerkat) | [Tidal Shores](https://chrisouta.github.io/3d_zoo/?lang=en#zone/21) | [Leafcutter ant](https://chrisouta.github.io/3d_zoo/?lang=en#animal/ant) |
| --- | --- | --- |
| [![Meerkats inside a sandy burrow](dist/views/den-meerkat-1.webp)](https://chrisouta.github.io/3d_zoo/?lang=en#entrance/meerkat) | [![A glass tunnel beneath the water at Tidal Shores](dist/views/zone-19.webp)](https://chrisouta.github.io/3d_zoo/?lang=en#zone/21) | [![A leafcutter ant on a green leaf](dist/views/ant.webp)](https://chrisouta.github.io/3d_zoo/?lang=en#animal/ant) |
| Walk down the stairs. Press **1** or **2** for a burrow camera and **0** to return to the tunnel. | Follow the glass passage and look up to see fish swimming overhead. | Slow the animation to **0.25×** and watch how the worker places its feet. |

Start at the [Lake Pavilion](https://chrisouta.github.io/3d_zoo/?lang=en#zone/13) and explore 3.9 km of paths and bridges across five districts. Plan a walk on the map or take one of six guided tours, including [Reef to open ocean](https://chrisouta.github.io/3d_zoo/?lang=en#tour/3).

Select an animal or its sign to open a close-up with a reference photograph, measurements and observation notes. Your browser saves bookmarks and collected field cards locally.

### Controls

- **Desktop** — Walk with **WASD** and hold **Shift** to move faster. Drag or use the arrow keys to look around. Scroll to zoom.
- **Touch** — Walk with the joystick, drag to look around, pinch to zoom and tap an animal to inspect it.

| Shortcut | Action | Shortcut | Action |
| --- | --- | --- | --- |
| **M** | Park map | **V** | Aerial view |
| **C** | Field guide | **T** | Guided tours |
| **U** | Facilities | **L** | Toggle labels |
| **[** **]** | Previous / next habitat | **J** **K** | Previous / next animal |
| **/** | All controls | **Esc** | Go back |

### How scale works

One world unit represents one metre. The [8 mm leafcutter ant](https://chrisouta.github.io/3d_zoo/?lang=en#animal/ant) and the [25 m blue whale](https://chrisouta.github.io/3d_zoo/?lang=en#animal/bluewhale) share that scale. Close-ups move the camera while the model keeps its size.

Each animal has a reference measurement, such as shoulder height, wingspan or shell length. These values describe the individuals on display. Some exhibits use a model of a related species. See the [measurement sources and asset credits](SOURCES.md) for details.

## Development

[`dist/`](dist/) contains the source modules and the complete static site. Edit the modules in place and refresh the browser. To self-host, serve the contents of `dist/` over HTTP or HTTPS, preserving the directory structure and license files. The [GitHub Pages workflow](https://github.com/chrisouta/3d_zoo/blob/main/.github/workflows/pages.yml) publishes changes to `dist/` on `main`.

| Area | Start here |
| --- | --- |
| Species data and tours | [`catalog.js`](dist/catalog.js) · [`collection.js`](dist/collection.js) |
| Districts and walking routes | [`delta.js`](dist/delta.js) · [`navigation.js`](dist/navigation.js) |
| Scene loading and rendering | [`venue.js`](dist/venue.js) · [`engine.js`](dist/engine.js) · [`optics.js`](dist/optics.js) |
| Models and animation | [`specimen.js`](dist/specimen.js) · [`motion.js`](dist/motion.js) · [`pelagics.js`](dist/pelagics.js) |

The [visitor guide](GUIDE.zh-CN.md), [model notes](MODELS.md) and [animation reference](MOTION.md) are available in Simplified Chinese.

### Tests

Run `npm test` to validate the species catalog, scale data, routes, model geometry, asset credits and packaged files. These checks run in Node.js without a browser.

For browser tests, leave `npm start` running and open a second terminal in the repository root.

```sh
npm install --no-save playwright@1.55.0
npx playwright install chromium
node tools/test-browser.mjs --all
```

The [test suite](tools/) also includes focused checks for movement, labels, burrows and aquarium entrances. Run `node tools/bench-walk.mjs` to measure frame times along four fixed routes. Set `ZOO_URL` if your server uses a different address.

## Contributing

[Report a bug](https://github.com/chrisouta/3d_zoo/issues/new) with the exact scene URL, browser, device and steps to reproduce it. A screenshot helps with rendering issues.

For pull requests, describe the change and the checks you ran. Include before-and-after screenshots for visual changes. When updating a measurement or adding a model, record the source and attribution in the [catalog](dist/catalog.js) or [model manifest](dist/credits/models.json), then run `node tools/sources.mjs` to refresh [SOURCES.md](SOURCES.md).

## Licensing and credits

The repository does not currently specify a license for the original application code.

Third-party models, photographs, fonts and libraries carry their own licenses. The [model manifest](dist/credits/models.json) lists 25 models under **CC BY-NC 4.0**. Check [SOURCES.md](SOURCES.md) and the [bundled notices](dist/credits/) for the applicable terms and attribution before reusing assets.
