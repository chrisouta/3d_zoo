import { browser, root, watch } from './browser.mjs'
import { writeFile } from 'node:fs/promises'
const b = await browser()
try {
  const p = await b.newPage()
  const errors = watch(p)
  p.on('pageerror', (e) => console.log(e.stack))
  for (const file of ['shadow', 'survey'])
    await p.route('**/' + file + '.html', (r) =>
      r.fulfill({ path: 'tools/' + file + '.html', contentType: 'text/html' }),
    )
  await p.goto(new URL('shadow.html', root).href)
  await p.waitForFunction(() => window.ready)
  const animals = {}
  for (let id of [
    'kangaroo',
    'peacock',
    'panda',
    'redeye',
    'giantswallow',
    'yak',
    'giraffe',
    'zebra',
    'lion',
    'eleaf',
    'polar',
    'emperor',
    'moose',
    'owl',
    'gorilla',
    'macaw',
    'toucan',
    'morpho',
    'chameleon',
    'manta',
    'turtle',
    'bluewhale',
    'clown',
    'flamingo',
  ]) {
    const a = await p.evaluate((id) => paint(id, true), id)
    animals[id] = 'data:image/webp;base64,' + a.src
  }
  await p.goto(new URL('survey.html', root).href)
  await p.waitForFunction(() => window.paintMap)
  const s = await p.evaluate((files) => paintMap(files), animals)
  if (errors.length) throw Error(errors.join(' '))
  await writeFile('dist/assets/valley.webp', Buffer.from(s, 'base64'))
} finally {
  await b.close()
}
