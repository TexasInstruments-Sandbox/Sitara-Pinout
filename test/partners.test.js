import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { listProducts, vendorOrder } from '../src/partners.js'
import { filterBoards, supports, types } from '../src/pins.js'
import { screenRows } from '../src/layout.js'

const path = (name) => new URL('../' + name, import.meta.url)
const data = (file) => JSON.parse(readFileSync(path('src/' + file + '.json')))
const modules = data('partners/catalog')
const brands = data('partners/brands')
const photos = data('partners/photos')
const base = readdirSync(path('src/data')).map((f) => data('data/' + f.slice(0, -5)))
const products = listProducts(base, modules)
const variants = modules.flatMap((m) => m.variants || [])
const active = variants.filter((v) => v.count)
const load = (id) => data('partners/maps/' + id)
const hash = (name) =>
  createHash('sha256')
    .update(readFileSync(path(name)))
    .digest('hex')

test('SitaraSOM products share the five existing BeagleBoard maps', () => {
  assert.equal(new Set(modules.map((m) => m.id)).size, 78)
  assert.equal(new Set(modules.map((m) => m.vendor)).size, 28)
  assert.equal(new Set(products.map((b) => b.id)).size, 88)
  assert.equal(products.length, 88)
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

test('carrier search includes aliases and available filtering excludes placeholder-only matches', () => {
  assert.equal(filterBoards(products, '', 'Dahlia', true).length, 2)
  assert.equal(filterBoards(products, 'Toradex', 'Lotus').length, 1)
  assert.equal(filterBoards(products, 'Toradex', 'Lotus', true).length, 0)
  assert.equal(filterBoards(products, '', 'BeagleMod', true).length, 0)
  assert.equal(filterBoards(products, 'BeagleBoard', 'black', true).length, 2)
})

test('only published options have routable maps and every pending option is tracked', () => {
  assert.equal(new Set(variants.map((v) => v.id)).size, variants.length)
  for (const v of variants) {
    assert.match(v.id, /^[a-z0-9-]+$/)
    assert.equal(new URL(v.source).protocol, 'https:')
    if (v.thumbnail) assert.ok(existsSync(path('public/catalog/' + v.thumbnail + '.webp')))
  }
  assert.deepEqual(readdirSync(path('src/partners/maps')).sort(), active.map((v) => v.id + '.json').sort())
  execFileSync(process.execPath, ['scripts/placeholders.mjs', '--check'], { cwd: path('.') })
})

test('partner contact identifiers, source links, diagrams, pin classes and routes are consistent', () => {
  for (const v of active) {
    const board = load(v.id)
    assert.equal(board.headers.length, v.count)
    assert.equal(new Set(board.headers.map((h) => h.id)).size, v.count)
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
  for (const { id } of active) {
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
