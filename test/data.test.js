import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const expected = {
  beaglebadge: { 'J28-J27': 30, 'J20-J21': 16, J6: 4, J7: 4, J25: 4, J29: 16 },
  'beaglebone-ai': { P8: 46, P9: 46, J92: 3, P2: 20 },
  'beaglebone-ai64': { P8: 46, P9: 50, J10: 16, J2: 3, J3: 3, J11: 10 },
  beagleplay: { J21: 16, J7: 4, J18: 4, J6: 3, J19: 10, J11: 10 },
  'beagley-ai': { J14: 40, J13: 3, J18: 4, J3: 10 },
  pocketbeagle: { P1: 36, P2: 36, JTAG: 7 },
  pocketbeagle2: { P1: 36, P2: 36, J4: 3, J1: 10 },
  'sk-am62-lp': { J3: 40, J10: 28, J11: 20, J19: 20 },
  'sk-am62-sip': { J3: 40, J9: 28, J10: 20, J17: 20 },
  'sk-am62a': { J3: 40, J8: 28, J19: 20 },
  'sk-am62b': { J3: 40, J9: 28, J10: 20, J17: 20 },
  'sk-am62p': { J4: 40, J11: 28, J14: 20, J1: 3, J23: 20 },
  'sk-am64b': { J4: 40, J9: 28, J10: 54, J14: 20 },
  'sk-am68': { J3: 40, J1: 3, J2: 3, J5: 3, J6: 3, J13: 20, J14: 6 },
  'sk-am69': { J27: 40, J4: 3, J5: 3, J8: 3, J9: 3, J15: 20, J18: 6 },
  'sk-tda4vm': { J3: 40, J1: 3, J2: 3, J5: 3, J6: 3, J9: 20, J7: 6 },
  tmds62levm: { J2: 30, J3: 10, J11: 10, J16: 4, J6: 4, J18: 4, J10: 20 },
  tmds64evm: { J1: 24, J2: 150, J3: 20, J4: 5, J5: 3, J7: 10, J31: 3, J32: 3, J25: 20 },
}
const dir = new URL('../src/data/', import.meta.url)
const files = readdirSync(dir).filter((file) => file.endsWith('.json'))
const load = (id) => JSON.parse(readFileSync(new URL(id + '.json', dir), 'utf8'))
const types = new Set('Power Ground GPIO PRU SPI I2C UART PWM Audio Analog CAN JTAG Other NC'.split(' '))
const range = (length) => Array.from({ length }, (_, i) => i + 1)

function positions(key, count) {
  if (key === 'tmds64evm/J2') return [...'ABCDE'].flatMap((row) => range(30).map((n) => row + n))
  if (key === 'tmds62levm/J11') return range(5).flatMap((n) => ['A0' + n, 'B0' + n])
  if (key === 'beaglebone-ai64/P9') return ['E1', 'E2', 'E3', 'E4', ...range(46)]
  if (key === 'pocketbeagle/JTAG') return ['EMU1', 'EMU0', 'TCK', 'TMS', 'TRST', 'TDI', 'TDO']
  return range(count)
}

test('board files match the supported TI and BeagleBoard roster', () => {
  assert.deepEqual(
    files.sort(),
    Object.keys(expected)
      .map((id) => id + '.json')
      .sort(),
  )
})

for (const [id, counts] of Object.entries(expected)) {
  test(id + ' has documented, complete header maps', () => {
    const board = load(id)
    assert.equal(board.id, id)
    assert.equal(board.vendor, /^(sk-|tmds)/.test(id) ? 'Texas Instruments' : 'BeagleBoard')
    for (const field of ['name', 'description', 'soc']) assert.match(board[field], /\S/, field)
    assert.ok(board.sources.length > 0)
    for (const { title, url } of board.sources) {
      assert.match(title, /\S/)
      assert.equal(new URL(url).protocol, 'https:', title)
    }
    assert.deepEqual(board.headers.map((h) => h.id).sort(), Object.keys(counts).sort())
    for (const h of board.headers) {
      const key = id + '/' + h.id
      assert.match(h.name, /\S/, key)
      assert.ok(['odd-even', 'sequential', 'single', 'matrix'].includes(h.layout), key)
      assert.equal(h.layout === 'matrix', key === 'tmds64evm/J2', key)
      assert.equal(h.pins.length, counts[h.id], key)
      assert.deepEqual(
        h.pins.map((p) => p.n),
        positions(key, counts[h.id]),
        key,
      )
      for (const p of h.pins) {
        const pin = key + '/' + p.n
        assert.match(p.label, /\S/, pin)
        assert.ok(types.has(p.type), pin)
        if (p.type !== 'NC') assert.match(p.signal, /\S/, pin)
        if (p.alt)
          assert.ok(Array.isArray(p.alt) && p.alt.every((s) => typeof s === 'string' && s.trim()), pin)
        for (const mode of Object.values(p.mux ?? {})) {
          assert.ok(Number.isInteger(mode) && mode >= 0 && mode < 16, pin)
        }
      }
    }
  })
}

test('board-specific routes and nonnumeric positions retain their identities', () => {
  const pin = (id, ref, n) =>
    load(id)
      .headers.find((h) => h.id === ref)
      .pins.find((p) => p.n === n)
  assert.equal(pin('sk-am62b', 'J3', 15).gpio, 'GPIO1_22')
  assert.equal(pin('sk-am62b', 'J3', 30).type, 'Ground')
  assert.equal(pin('sk-am62-lp', 'J3', 30).gpio, 'GPIO0_32')
  assert.equal(pin('sk-am62p', 'J4', 12).signal, 'EXP_SPI2_CLK')
  assert.equal(pin('beagley-ai', 'J14', 3).mux.MCU_I2C0_SDA, 0)
  assert.equal(pin('beaglebone-ai64', 'P9', 'E1').signal, 'EXP_USB1_DN4_D_P')
  assert.equal(pin('tmds64evm', 'J2', 'E1').label, 'I2C0_SCL')
  assert.equal(pin('tmds62levm', 'J11', 'A01').label, 'POT1')
  assert.equal(pin('tmds62levm', 'J11', 'A02').signal, 'ADC0_AIN0')
})
