import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { withSharedPinout } from '../src/partners.js'
import { withProcessor } from '../src/processor.js'
import { matchedField, modesFor, pinTypes, signalFunction, supports } from '../src/pins.js'

const dir = (s) => new URL('../src/' + s, import.meta.url)
const data = (s) => JSON.parse(readFileSync(dir(s + '.json')))
const tables = Object.fromEntries(
  readdirSync(dir('processors')).map((file) => [file.slice(0, -5), data('processors/' + file.slice(0, -5))]),
)
const original = readdirSync(dir('data')).map((file) => data('data/' + file.slice(0, -5)))
const partners = data('partners/catalog').flatMap((product) =>
  (product.variants || [])
    .filter((variant) => variant.count || variant.draftCount)
    .map((variant) => {
      const source = data('partners/maps/' + variant.id)
      const map = source.sharedPinout
        ? withSharedPinout(source, data('partners/maps/' + source.sharedPinout))
        : source
      const resolved = map.processor ? withProcessor(map, tables[map.processor]) : map
      return { ...variant, soc: product.soc, ...resolved }
    }),
)
const published = [...original, ...partners.filter((b) => b.count)]
const drafts = partners.filter((b) => b.draftCount)
const contacts = (board) => board.headers.flatMap((h) => h.pins)
const signal = (pin) => !['NC', 'Ground', 'Power'].includes(pin.type)
const keys = {
  AM3358: 'am335',
  AM5729: 'am57',
  AM62A7: 'am62a',
  AM6254: 'am62',
  AM625SIP: 'am62',
  AM62P54: 'am62p',
  AM62L32: 'am62l',
  AM6442: 'am64',
  AM67A: 'am67',
  AM68A: 'am68',
  AM69A: 'am69',
}
function tableKey(board) {
  if (board.id === 'sk-am62-lp' || board.id.startsWith('osd62x-pm-octavo-')) return 'am62-amc'
  return keys[board.soc] || board.soc.toLowerCase()
}

// An endpoint can have more than one ball, and one signal can occur at
// multiple modes. Preserve both dimensions when comparing the source tables.
function entries(mux, additionalModes, belongs = () => true) {
  return [mux, additionalModes]
    .flatMap((m) => Object.entries(m || {}))
    .filter(([name]) => belongs(name))
    .map(([name, mode]) => [mode, name.toUpperCase()])
    .sort()
}

test('Numbered assignments agree with the device and package for every mapped ball', () => {
  for (const board of [...published, ...drafts]) {
    const key = tableKey(board)
    if (board.processor) assert.equal(board.processor, key, board.id)
    const table = tables[key]
    for (const header of board.headers) {
      for (const pin of header.pins) {
        const ref = [board.id, header.id, pin.n].join('/')
        if (!signal(pin) || pin.fixed) assert.ok(!pin.mux, ref)
        if (pin.mux) {
          assert.ok(pin.ball && table, ref)
          for (const gpio of pin.gpio?.split(' / ') || []) {
            assert.ok(pin.mux[gpio] != null || pin.inputOnly?.includes(gpio), ref + ' ' + gpio)
          }
        }
        if (pin.muxSignal) assert.ok(pin.mux[pin.muxSignal] != null, ref)
        if (!pin.ball || !signal(pin)) continue
        for (const ball of pin.ball.split(' / ')) {
          const expected = entries(table.balls[ball], table.additionalModes?.[ball])
          const assigned = entries(pin.mux, pin.additionalModes, (name) => !pin.pads || pin.pads[name] === ball)
          // AM335x names shared by both balls carry a disambiguating suffix.
          for (const pair of assigned) pair[1] = pair[1].replace(' (' + ball + ')', '')
          assert.deepEqual(assigned, expected, ref + ' ' + ball)
        }
      }
    }
  }
})

// These signals are on other devices, conditioned nets or external circuits.
// Re-review each new exception before publishing a connector.
const boardSignals = {
  pocketbeagle: 'P2.12 P2.16',
  'sk-am62a': 'J3.39 J8.5 J19.4 J19.8 J19.9',
  'beaglebone-ai': 'P9.9 P9.10 P9.33 P9.35 P9.36 P9.37 P9.38 P9.39 P9.40 P2.4',
  beaglebadge: 'J29.10',
  'beaglebone-ai64': 'P9.E1 P9.E2 P9.9 P9.10',
  beagleplay: 'J11.2 J11.4 J11.6 J11.8 J11.10',
  pocketbeagle2: 'P2.12 P2.16 P2.26',
  'sk-am62-lp': 'J3.39 J10.5 J11.3 J19.4 J19.8 J19.9',
  'sk-am62-sip': 'J3.39 J10.3 J17.4 J17.8 J17.9',
  'sk-am62b': 'J3.39 J10.3 J17.4 J17.8 J17.9',
  'sk-am62p': 'J4.39 J11.5 J14.3 J23.4 J23.8 J23.9',
  'sk-am64b': 'J4.39 J10.3 J14.4 J14.8 J14.9',
  'sk-am68': 'J1.1 J1.3 J2.1 J2.3 J5.1 J5.3 J6.1 J6.3 J13.4 J13.9 J13.15',
  'sk-am69': 'J4.1 J4.3 J5.1 J5.3 J8.1 J8.3 J9.1 J9.3 J15.4 J15.8 J15.9 J15.15',
  'sk-tda4vm': 'J1.1 J1.3 J2.1 J2.3 J5.1 J5.3 J6.1 J6.3 J9.4 J9.9 J9.15',
  tmds62levm: 'J11.A01 J10.4 J10.8 J10.9',
  tmds64evm: 'J2.A17 J2.B17 J2.E4 J4.4 J31.1 J31.3 J32.1 J32.3 J25.4 J25.8 J25.9',
  'beaglebone-black': 'P9.9',
  'beaglebone-black-industrial': 'P9.9',
}

test('Published signal contacts require numbered functions, a fixed ball or a reviewed board route', () => {
  for (const board of published) {
    const external = []
    for (const header of board.headers) {
      for (const pin of header.pins.filter(signal)) {
        if (pin.mux) continue
        if (pin.fixed) assert.ok(pin.ball && !pin.gpio, board.id)
        else external.push(header.id + '.' + pin.n)
      }
    }
    assert.equal(external.join(' '), boardSignals[board.id] || '', board.id)
  }
})

test('The InHand headers expose both the labeled signal and all alternate UART modes', () => {
  for (const [id, ball, uart, mode, count] of [
    ['mo-62a-inhand-am62a', 'K17', 'UART6_TXD', 3, 11],
    ['mo-68a-inhand-am68', 'Y25', 'UART3_TXD', 11, 14],
  ]) {
    const header = published.find((b) => b.id === id).headers[0]
    assert.equal(header.pins.filter((p) => p.mux).length, 28)
    assert.equal(header.pins.filter((p) => supports(p, 'UART')).length, count)
    const pin = header.pins[6]
    assert.equal(pin.ball, ball)
    assert.equal(pin.mux[signalFunction(pin)], 7)
    assert.equal(pin.mux[uart], mode)
    assert.ok(pinTypes(pin).includes('UART'))
    assert.equal(matchedField(pin, header, uart), uart)
  }
  const mo62 = contacts(published.find((b) => b.id === 'mo-62a-inhand-am62a'))[21]
  assert.deepEqual([mo62.voltage, mo62.supply, mo62.padVoltage], ['3.3 V', 'VDDSHV1', '1.8 V'])
})

test('Package lookup distinguishes ALW and AMC, preserves aliases and skips unknown routing', () => {
  const header = { pins: [{ ball: 'K24', alt: ['UART0_TXD'] }, { ball: 'H19' }, { label: 'UART4_TXD' }] }
  const board = { sources: [], headers: [header] }
  const alw = withProcessor(board, tables.am62).headers[0].pins
  const amc = withProcessor(board, tables['am62-amc']).headers[0].pins
  assert.equal(alw[0].mux.UART4_TXD, 3)
  assert.deepEqual(modesFor(alw[0], 'UART'), ['UART4_TXD'])
  assert.equal(amc[1].mux.UART4_TXD, 3)
  assert.equal(alw[1].mux, undefined)
  assert.equal(alw[2].mux, undefined)
  assert.equal(header.pins[0].mux, undefined)
})

test('Draft carrier maps share verified package modes without becoming published', () => {
  const draft = (id) => drafts.find((board) => board.id === id)
  const dahlia = draft('verdin-am62-toradex-am62--dahlia-carrier-board')
  const sda = contacts(dahlia).find((p) => p.ball === 'A17')
  assert.equal(sda.mux.I2C1_SDA, 0)
  assert.ok(supports(sda, 'UART'))
  const pico = draft('pico-am62-aaeon-am62')
  const sd = pico.headers.find((h) => h.id === 'CN16').pins[0]
  assert.deepEqual([sd.ball, sd.mux.MMC1_DAT2, sd.mux.UART2_TXD], ['C21', 0, 3])
  const mity = draft('mitysom-am57x-critical-link-am57')
  const video = contacts(mity).find((p) => p.label === 'VIN2A_DE0')
  assert.equal(video.mux.vin2a_de0, 0)
  assert.ok(contacts(mity).filter((p) => p.label === 'RESERVED (NC)').every((p) => p.type === 'NC' && !p.mux))
})
