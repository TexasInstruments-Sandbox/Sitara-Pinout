import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const dir = new URL('../src/data/', import.meta.url)
const boards = readdirSync(dir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync(new URL(file, dir), 'utf8')))

for (const { id, headers } of boards) {
  test(id + ' documents every contact voltage or connection status', () => {
    for (const h of headers) {
      for (const p of h.pins) {
        const key = [id, h.id, p.n].join('/')
        assert.match(p.voltage, /\S/, key)
        if (p.type === 'Ground') assert.equal(p.voltage, '0 V', key)
        if (p.type === 'NC') assert.equal(p.voltage, 'NC', key)
      }
    }
  })
}

function check(id, ref, n, supply, padVoltage, voltage) {
  const h = boards.find((b) => b.id === id).headers.find((header) => header.id === ref)
  const p = h.pins.find((pin) => pin.n === n)
  const key = [id, ref, n].join('/')
  assert.deepEqual([p.supply, p.padVoltage, p.voltage], [supply, padVoltage, voltage], key)
  if (padVoltage !== voltage) assert.match(p.voltageNote, /\S/, key)
}

test('AM62 starter kits distinguish processor banks from translated header levels', () => {
  for (const id of ['sk-am62a', 'sk-am62b', 'sk-am62-sip', 'sk-am62-lp', 'sk-am62p']) {
    const user = id === 'sk-am62p' ? 'J4' : 'J3'
    const mcu = { 'sk-am62a': 'J8', 'sk-am62p': 'J11', 'sk-am62-lp': 'J10' }[id] ?? 'J9'
    check(id, user, 8, 'VDDSHV0', '3.3 V', '3.3 V')
    check(id, user, 13, 'VDDSHV3', '3.3 V', '3.3 V')
    check(id, user, 22, 'VDDSHV1', '1.8 V', '3.3 V')
    check(id, mcu, 4, 'VDDSHV_MCU', '3.3 V', '3.3 V')
    check(id, mcu, 16, 'VDDSHV_CANUART', '3.3 V', '3.3 V')
    for (const n of [26, 28]) check(id, mcu, n, 'VDDS_OSC0', '1.8 V', '3.3 V')
  }
})

test('AM62L separates ADC input range from GPIO and MCAN levels', () => {
  check('tmds62levm', 'J2', 1, 'VDDSHV0', '3.3 V', '3.3 V')
  check('tmds62levm', 'J16', 2, 'VDDSHV1', '3.3 V', '3.3 V')
  for (const n of ['A02', 'A03', 'A04', 'A05']) {
    check('tmds62levm', 'J11', n, 'VDDA_ADC', '1.8 V', '0–1.8 V')
  }
})
