import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { filterBoards, matchedField, rows } from '../src/pins.js'

const read = (name) => readFileSync(new URL('../' + name, import.meta.url))
const boards = readdirSync(new URL('../src/data/', import.meta.url)).map((f) =>
  JSON.parse(read('src/data/' + f)),
)
const photos = JSON.parse(read('src/photos.json'))
const header = (id, ref) => boards.find((b) => b.id === id).headers.find((h) => h.id === ref)

test('Every photo matches its measured image and generated guide', () => {
  for (const [id, image] of Object.entries(photos)) {
    const webp = read('public/boards/' + id + '.webp')
    assert.equal(createHash('sha256').update(webp).digest('hex'), image.sha256, id)
    assert.ok(read('public/guides/' + id + '.svg').includes(webp.toString('base64')), id)
  }
  for (const board of boards) {
    assert.ok(read('public/catalog/' + board.id + '.webp').length)
    for (const { id } of board.headers) {
      const [l, t, r, b] = photos[board.id].markers[id] || photos[board.id + '-rear'].markers[id]
      assert.ok(l >= 0 && t >= 0 && l < r && t < b && r <= 1 && b <= 1, board.id + ' ' + id)
    }
  }
})

test('Connector rows preserve wiring order and show each position exactly once', () => {
  for (const b of boards)
    for (const h of b.headers) {
      assert.deepEqual(
        rows(h)
          .flat()
          .map((p) => p.n)
          .sort(),
        h.pins.map((p) => p.n).sort(),
      )
    }
  assert.deepEqual(
    rows(header('beagleplay', 'J21'))[0].map((p) => p.n),
    [1, 16],
  )
  assert.deepEqual(
    rows(header('beaglebone-ai64', 'P9'))[2].map((p) => p.n),
    [1, 2],
  )
  assert.deepEqual(
    rows(header('tmds64evm', 'J2'))[29].map((p) => p.n),
    ['A30', 'B30', 'C30', 'D30', 'E30'],
  )
})

test('Search handles processor names, GPIO lines, mux options, physical numbers and special identifiers', () => {
  assert.equal(filterBoards(boards, 'BeagleBoard', 'am67a')[0].id, 'beagley-ai')
  assert.equal(filterBoards(boards, '', 'sk am62b')[0].id, 'sk-am62b')
  const h = header('sk-am62b', 'J3')
  for (const term of ['3', 'pin 3', 'J3.3', 'GPIO0_44', 'K24', 'uart4 txd', 'EXP_I2C2_SDA']) {
    assert.ok(matchedField(h.pins[2], h, term), term)
  }
  assert.equal(h.pins.filter((p) => matchedField(p, h, '3')).length, 1)
  const p9 = header('beaglebone-ai64', 'P9')
  assert.ok(matchedField(p9.pins[1], p9, 'P9.E2'))
})
