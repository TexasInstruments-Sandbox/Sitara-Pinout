import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { listProducts, vendorOrder, visibleVariants, withSharedPinout } from '../src/partners.js'
import { filterBoards, supports, types } from '../src/pins.js'
import { screenRows } from '../src/layout.js'
import { withProcessor } from '../src/processor.js'

const path = (name) => new URL('../' + name, import.meta.url)
const data = (file) => JSON.parse(readFileSync(path('src/' + file + '.json')))
const modules = data('partners/catalog')
const brands = data('partners/brands')
const photos = data('partners/photos')
const base = readdirSync(path('src/data')).map((f) => data('data/' + f.slice(0, -5)))
const products = listProducts(base, modules)
const variants = modules.flatMap((m) => m.variants || [])
const active = variants.filter((v) => v.count)
const mapped = variants.filter((v) => v.count || v.draftCount)
const load = (id) => {
  const map = data('partners/maps/' + id)
  if (map.sharedPinout) return withSharedPinout(map, load(map.sharedPinout))
  return map.processor ? withProcessor(map, data('processors/' + map.processor)) : map
}
const hash = (name) =>
  createHash('sha256')
    .update(readFileSync(path(name)))
    .digest('hex')

test('SitaraSOM products share the five existing BeagleBoard maps', () => {
  assert.equal(new Set(modules.map((m) => m.id)).size, 77)
  assert.equal(new Set(modules.map((m) => m.vendor)).size, 28)
  assert.equal(new Set(products.map((b) => b.id)).size, 90)
  assert.equal(products.length, 90)
  for (const m of modules) {
    if (m.boardId) assert.equal(base.find((b) => b.id === m.boardId)?.name, m.name)
    else assert.ok(m.variants.length > 0)
    assert.ok(['Preferred', 'Registered', 'Premium'].includes(m.tier))
    if (m.thumbnail) assert.ok(existsSync(path('public/catalog/' + m.thumbnail + '.webp')))
  }
})

test('featured firms precede the alphabetical tier groups, with local badge and vendor assets', () => {
  const order = vendorOrder(products)
  assert.deepEqual(order.slice(0, 5), ['Texas Instruments', 'BeagleBoard', 'Phytec', 'Toradex', 'TQ'])
  const rest = order.slice(5)
  assert.deepEqual(
    rest,
    ['Registered', 'Preferred', 'Premium'].flatMap((tier) => {
      assert.ok(existsSync(path('public/partner-badges/' + tier.toLowerCase() + '.png')))
      return rest
        .filter((v) => modules.find((m) => m.vendor === v).tier === tier)
        .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    }),
  )
  for (const v of order.slice(2)) assert.ok(existsSync(path('public/vendors/' + brands[v].logo)), v)
})

test('published boards and carrier combinations are the default, including for filtered searches', () => {
  assert.equal(filterBoards(products, '', '').length, 21)
  assert.equal(filterBoards(products, '', '', true).length, 90)
  assert.equal(filterBoards(products, '', 'Mallow', true).length, 2)
  assert.equal(filterBoards(products, '', 'Mallow').length, 0)
  assert.equal(filterBoards(products, 'Toradex', 'Lotus', true).length, 1)
  assert.equal(filterBoards(products, 'Toradex', 'Lotus').length, 0)
  assert.equal(filterBoards(products, '', 'BeagleMod').length, 0)
  assert.equal(filterBoards(products, 'BeagleBoard', 'black').length, 1)
  for (const m of products) {
    assert.deepEqual(
      visibleVariants(m),
      m.variants.filter((v) => v.count),
    )
    assert.deepEqual(visibleVariants(m, true), m.variants)
  }
})

test('Black and Industrial share one pinout with version-specific photos and documentation', () => {
  const [product] = filterBoards(products, 'BeagleBoard', 'BeagleBone Black Industrial')
  assert.deepEqual(visibleVariants(product).map((v) => v.version), ['Standard', 'Industrial'])
  const [standard, industrial] = product.variants.map((v) => load(v.id))
  assert.deepEqual(industrial.headers, standard.headers)
  assert.deepEqual(industrial.boot.presets, standard.boot.presets)
  assert.notDeepEqual(industrial.sources, standard.sources)
  assert.equal(industrial.boot.locator.asset, 'beaglebone-black-industrial')
  assert.equal(standard.boot.locator.asset, 'beaglebone-black')
})

test('hold incomplete pinouts and configurations with poor visuals, independently of the carrier', () => {
  const tq = modules.find((m) => m.id === 'tqma65xx-tq-am65')
  assert.equal(visibleVariants(tq).length, 0)
  assert.ok(tq.variants.every((v) => v.needs === 'photo'))
  for (const v of mapped) {
    if (v.draftCount) {
      assert.ok(!v.count && v.reason && ['photo', 'thumbnail', 'diagram', 'coverage'].includes(v.needs), v.id)
    } else {
      const { headers } = load(v.id)
      assert.ok(!v.needs && !v.partial && !v.reason && photos[v.id], v.id)
      assert.ok(
        headers.some(
          (h) =>
            !/JTAG|console|debug/i.test(h.name) &&
            h.pins.some((p) => !['NC', 'Power', 'Ground', 'JTAG', 'UART'].includes(p.type)),
        ),
        v.id,
      )
    }
  }
  assert.ok(!active.some((v) => v.id === 'conga-stda4-congatec-tda4vm'))
  for (const query of ['Lyra', 'Electra', 'Lynx', 'PCM-953', 'PICO-AM62', 'MITYSOM-AM62A', 'OK6254-C']) {
    assert.ok(filterBoards(products, '', query, true).length, query)
    assert.equal(filterBoards(products, '', query).length, 0, query)
  }
})

test('all published connectors have physical diagrams and individual locations on the board', () => {
  const images = { ...data('photos'), ...data('faces'), ...photos }
  for (const product of products) {
    for (const variant of visibleVariants(product)) {
      const { id } = variant
      const board = product.headers ? product : load(id)
      const faces = [images[id], images[id + '-front'], images[id + '-rear']].filter(Boolean)
      const locations = new Set()
      for (const h of board.headers) {
        const key = id + '/' + h.id
        assert.ok(!h.index, key + ' is only a contact list')
        assert.equal(screenRows(h).flat().length, h.pins.length, key)
        const face = faces.find((image) => image.markers?.[h.id])
        assert.ok(face, key + ' has no board locator')
        const rect = face.markers[h.id]
        const location = faces.indexOf(face) + '/' + rect.join()
        if (locations.has(location)) assert.ok(board.canHeaders?.includes(h.id), key + ' shares a locator')
        locations.add(location)
        if (product.headers) continue // Original board orientations are checked in explorer.test.js.
        assert.ok(h.view, key + ' needs an explicit orientation')
        const [l, t, r, b] = rect
        const horizontal = (r - l) * face.width > (b - t) * face.height
        assert.equal(Boolean(h.view.horizontal), horizontal, key + ' is rotated relative to the photo')
      }
    }
  }
})

test('published thumbnails, board views and physical layouts match the visual review', () => {
  const reviewed = JSON.parse(readFileSync(path('test/reviewed-visuals.json')))
  const images = { ...data('photos'), ...data('faces'), ...photos }
  const current = {}
  for (const product of products) {
    for (const variant of visibleVariants(product)) {
      const { id } = variant
      const thumb = variant.thumbnail || product.thumbnail
      assert.ok(thumb && (!variant.carrier || variant.thumbnail), id + ' needs its own thumbnail')
      const board = product.headers ? product : load(id)
      const faces = [id, id + '-front', id + '-rear'].filter((key) => images[key])
      const visual = {
        thumbnail: hash('public/catalog/' + thumb + '.webp'),
        faces: faces.map((key) => {
          const { file, width, height, turn, markers, markerAngles } = images[key]
          return [hash('public/boards/' + (file || key) + '.webp'), width, height, turn, markers, markerAngles]
        }),
        canHeaders: board.canHeaders,
        diagrams: board.headers.map((h) => [h.id, h.layout, h.view, h.pins.map((p) => p.n)]),
      }
      current[id] = createHash('sha256').update(JSON.stringify(visual)).digest('hex')
    }
  }
  assert.deepEqual(current, reviewed, 'Review the changed visuals before updating test/reviewed-visuals.json')
})

test('configuration jumper banks stay out of draft and published connector lists', () => {
  // Designators are local to the carrier. For example, X16 is an expansion socket on Mallow.
  const excluded = {
    'aquila-development-board': ['J1', 'J2', 'J7', 'J8', 'J9'],
    'verdin-development-board': ['X3', 'X6', 'X16'],
    'ok6254-c': ['P35'],
  }
  for (const { id, headers } of [...base, ...mapped.map(({ id }) => ({ id, ...load(id) }))]) {
    const carrier = id.split('--')[1]
    for (const h of headers) {
      assert.doesNotMatch(h.name, /\bjumpers?\b/i, id + '/' + h.id)
      assert.ok(!excluded[carrier]?.includes(h.id), id + '/' + h.id)
    }
  }
  for (const soc of ['am62', 'am62p']) {
    const module = 'verdin-' + soc + '-toradex-' + soc
    assert.ok(load(module + '--mallow-carrier-board').headers.some((h) => h.id === 'X16'))
  }
  assert.ok(load('fet6254-c-forlinx-am62--ok6254-c').headers.some((h) => h.id === 'P36'))
})

test('published and draft maps are accounted for and every pending option is tracked', () => {
  assert.equal(new Set(variants.map((v) => v.id)).size, variants.length)
  for (const v of variants) {
    assert.match(v.id, /^[a-z0-9-]+$/)
    assert.equal(new URL(v.source).protocol, 'https:')
    if (v.thumbnail) assert.ok(existsSync(path('public/catalog/' + v.thumbnail + '.webp')))
  }
  assert.deepEqual(readdirSync(path('src/partners/maps')).sort(), mapped.map((v) => v.id + '.json').sort())
  execFileSync(process.execPath, ['scripts/placeholders.mjs', '--check'], { cwd: path('.') })
})

test('partner contact identifiers, source links, diagrams, pin classes and routes are consistent', () => {
  for (const v of mapped) {
    const board = load(v.id)
    assert.equal(board.headers.length, v.count || v.draftCount)
    assert.equal(new Set(board.headers.map((h) => h.id)).size, v.count || v.draftCount)
    assert.ok(board.sources.length > 0)
    for (const { title, url } of board.sources) {
      assert.ok(title && new URL(url).protocol === 'https:', v.id)
    }
    for (const h of board.headers) {
      const key = v.id + '/' + h.id
      assert.match(h.id, /^[\w.-]+$/, key)
      assert.ok(h.name && h.note && h.pins.length, key)
      assert.ok(['single', 'odd-even', 'parallel', 'sequential'].includes(h.layout), key)
      assert.equal(new Set(h.pins.map((p) => String(p.n))).size, h.pins.length, key)
      if (!h.index) assert.deepEqual(new Set(screenRows(h).flat()), new Set(h.pins), key)
      if (v.partial) assert.ok(h.index, key)
      for (const p of h.pins) {
        assert.match(String(p.n), /^[\w.+-]+$/, key)
        assert.ok(p.label?.trim() && types.includes(p.type), key + '/' + p.n)
        if (p.mux) assert.ok(Object.values(p.mux).every(Number.isInteger), key)
      }
    }
  }
})

test('photo hashes and normalized marker coordinates match the shipped boards', () => {
  for (const { id } of mapped) {
    const board = load(id)
    assert.ok(photos[id], id)
    for (const face of [id, id + '-rear']) {
      const image = photos[face]
      if (!image) continue
      assert.equal(hash('public/boards/' + (image.file || face) + '.webp'), image.sha256, face)
      for (const [ref, [l, t, r, b]] of Object.entries(image.markers)) {
        assert.ok(
          board.headers.some((h) => h.id === ref),
          ref,
        )
        assert.ok(l >= 0 && t >= 0 && r > l && r <= 1 && b > t && b <= 1, face + '/' + ref)
      }
    }
  }
})

test('carrier selection changes the connector set and maintains physical pin numbering', () => {
  const base = 'verdin-am62-toradex-am62'
  assert.equal(load(base).headers[0].pins.length, 260)
  assert.equal(load(base + '--dahlia-carrier-board').headers[0].id, 'X20')
  assert.equal(load(base + '--mallow-carrier-board').headers[0].id, 'X10')
  const cn70 = load('pico-am62-aaeon-am62').headers.find((h) => h.id === 'CN70')
  assert.deepEqual(
    screenRows(cn70).map((r) => r.map((p) => p.n)),
    [
      [8, 9, 10, 11, 12, 13, 14],
      [1, 2, 3, 4, 5, 6, 7],
    ],
  )
  const cape = load('beaglebone-black').headers.find((h) => h.id === 'P9')
  assert.match(cape.pins[40].ball, / \/ /)
  assert.ok(cape.pins.some((p) => supports(p, 'CAN')))
  assert.ok(supports({ mux: { EHRPWM2A: 4 } }, 'PWM'))
  assert.ok(supports({ alt: ['dcan0_tx'] }, 'CAN'))
})

test('PICO-AM62 Mini Card slots have opposing pin-one ends and a keyed contact bank', () => {
  const headers = load('pico-am62-aaeon-am62').headers
  for (const [id, first, last, split] of [
    ['CN12', [1, 2], [51, 52], 8],
    ['CN13', [52, 51], [2, 1], 18],
  ]) {
    const h = headers.find((h) => h.id === id)
    assert.equal(h.view.style, 'mini-card')
    const grid = screenRows(h).map((row) => row.map((p) => p.n))
    assert.deepEqual(grid[0], first)
    assert.deepEqual(grid.at(-1), last)
    assert.deepEqual(
      [...grid[split - 1], ...grid[split]].sort((a, b) => a - b),
      [15, 16, 17, 18],
    )
  }
})

test('all partner photos and thumbnails have transparency, including the shared Dahlia carrier', () => {
  const files = [
    ...Object.entries(photos).map(([id, f]) => 'boards/' + (f.file || id)),
    ...[...modules, ...variants].filter((m) => m.thumbnail).map((m) => 'catalog/' + m.thumbnail),
  ]
  for (const file of new Set(files)) {
    const webp = readFileSync(path('public/' + file + '.webp'))
    assert.equal(webp.toString('ascii', 12, 16), 'VP8X', file)
    assert.ok(webp[20] & 0x10, file)
  }
})
