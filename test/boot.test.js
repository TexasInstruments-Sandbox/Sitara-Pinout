import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { bootFields, bootPresets, decodeBoot, flipSwitch, matchingPreset, reducedMode } from '../src/boot.js'
import { rotateRect } from '../src/layout.js'

const path = (file) => new URL('../' + file, import.meta.url)
const read = (file) => readFileSync(path(file), 'utf8')
const files = (dir) =>
  readdirSync(path(dir))
    .filter((f) => f.endsWith('.json'))
    .sort()
const configs = Object.fromEntries(
  files('src/boot').map((f) => [f.slice(0, -5), JSON.parse(read('src/boot/' + f))]),
)
const images = { ...JSON.parse(read('src/photos.json')), ...JSON.parse(read('src/faces.json')) }

test('Every board has boot references, a control layout and a locator for its physical controls', () => {
  assert.deepEqual(files('src/boot'), files('src/data'))
  for (const [id, { banks, displayOrder, button, locator, presets, sources }] of Object.entries(configs)) {
    assert.ok(presets.length && sources.length, id)
    for (const { name, url } of sources) assert.ok(name && new URL(url).protocol === 'https:', id)
    const names = banks.map((bank) => bank.id)
    assert.equal(new Set(names).size, names.length, id)
    if (displayOrder) assert.deepEqual([...displayOrder].sort(), names.sort(), id)
    for (const bank of banks) {
      assert.ok([4, 8].includes(bank.count), id)
      assert.equal(typeof bank.reverse, 'boolean', id)
      assert.ok(
        { vertical: ['left', 'right'], horizontal: ['top', 'bottom'] }[bank.axis]?.includes(bank.on),
        id,
      )
    }
    if (!button && !banks.length) continue
    const { asset, rect } = locator
    assert.ok([id, id + '-front'].includes(asset) && images[asset], id)
    assert.equal(rect.length, 4, id)
    assert.ok(rect.every(Number.isFinite), id)
    const [l, t, r, b] = rotateRect(rect, images[asset].turn)
    assert.ok(l >= 0 && t >= 0 && l < r && t < b && r <= 1 && b <= 1, id)
  }
  for (const state of ['on', 'off']) {
    assert.ok(read('public/dip-' + state + '.svg').includes('data-state="' + state.toUpperCase() + '"'))
  }
})

test('Each DIP preset matches its printed switches and decodes to the documented boot order', () => {
  for (const [id, { banks, presets }] of Object.entries(configs)) {
    if (!banks.length) continue
    for (const [index, { name, bits, primary, backup }] of presets.entries()) {
      const key = id + ' ' + name
      assert.deepEqual(
        bits.map((s) => s.length),
        banks.map((bank) => bank.count),
        key,
      )
      assert.ok(
        bits.every((s) => /^[01]+$/.test(s)),
        key,
      )
      assert.equal(matchingPreset(presets, bits), index, key)
      const result = decodeBoot(id, bits)
      assert.equal(result.primary, primary, key)
      assert.equal(result.backup, backup ?? 'Not specified', key)
      assert.equal(result.warning, undefined, key)
    }
    const original = presets[0].bits.slice()
    for (const [i, bank] of banks.entries()) {
      for (let j = 0; j < bank.count; j++) {
        const next = flipSwitch(presets[0].bits, i, j)
        assert.notEqual(next[i][j], original[i][j], id)
        assert.deepEqual(flipSwitch(next, i, j), original, id)
        assert.deepEqual(presets[0].bits, original, id)
      }
    }
  }
})

// Physical switch order within each bank. P, B and C stand for primary,
// backup and clock. A dash is a switch outside all three selectors.
function switchFields(id, bits) {
  if (bits.length === 1) return 'PPP-'
  if (id === 'sk-am64b') return '--BBBBPP' + 'PPPPPCCC'
  if (id === 'tmds62levm') {
    return reducedMode(id, bits) ? '--------' + 'PPPP' + '----' : 'CCCPPPPP' + 'BB--' + 'PPBB'
  }
  return 'CCCPPPPP' + 'PPBBBB--'
}

test('Each selector round-trips its choices without changing switches belonging to other fields', () => {
  for (const [id, config] of Object.entries(configs)) {
    if (!config.banks.length) continue
    for (const revision of config.revisions ? Object.keys(config.revisions) : [undefined]) {
      const presets = bootPresets(config, revision)
      for (const { name, bits } of presets) {
        const key = id + ' ' + name
        const positions = switchFields(id, bits)
        const fields = bootFields(id, presets, bits)
        assert.ok(fields.primary.length > 1, key)
        assert.equal(!!fields.backup, positions.includes('B'), key)
        assert.equal(fields.clock.length > 1, positions.includes('C'), key)
        for (const [field, options] of Object.entries(fields)) {
          const current = options.filter((o) => o.selected)
          assert.deepEqual(
            current.map((o) => o.bits),
            [bits],
            key,
          )
          for (const option of options) {
            const next = option.bits.join('')
            for (const [i, bit] of [...bits.join('')].entries()) {
              if (bit !== next[i]) assert.equal(positions[i], field[0].toUpperCase(), key + ' ' + field)
            }
            const after = bootFields(id, presets, option.bits)[field]
            assert.deepEqual(
              after.filter((o) => o.selected),
              [{ ...option, selected: true }],
              key,
            )
            assert.deepEqual(after.find((o) => o.label === current[0].label)?.bits, bits, key)
            const result = decodeBoot(id, option.bits, revision)
            if (field === 'backup') {
              assert.equal(option.label, result.backup === 'Ethernet' ? 'Ethernet RGMII' : result.backup, key)
            }
            if (field === 'clock' && fields.clock.length > 1 && option.label !== '25 MHz') {
              assert.match(result.warning, /25 MHz/, key)
            }
          }
        }
      }
    }
  }
})

test('AM64x SK and EVM wire the same boot word in opposite directions', () => {
  const sk = configs['sk-am64b']
  assert.deepEqual(sk.displayOrder, ['SW3', 'SW2'])
  assert.ok(sk.banks.every((bank) => bank.reverse && bank.on === 'left'))
  assert.ok(
    configs.tmds64evm.banks.every((bank) => !bank.reverse && bank.on === 'top' && bank.axis === 'horizontal'),
  )
  const bits = ['00000010', '01000011']
  const fields = bootFields('sk-am64b', sk.presets, bits)
  const uart = fields.backup.find((o) => o.label === 'UART').bits
  assert.deepEqual(uart, ['00001110', '01000011'])
  assert.equal(matchingPreset(sk.presets, uart), -1)
  assert.deepEqual(decodeBoot('sk-am64b', uart), { primary: 'microSD', backup: 'UART' })
  assert.deepEqual(decodeBoot('tmds64evm', ['11000010', '01110000']), decodeBoot('sk-am64b', uart))
  assert.match(decodeBoot('sk-am64b', flipSwitch(bits, 1, 7)).warning, /SW3/)
  assert.match(decodeBoot('tmds64evm', ['01000010', '01000000']).warning, /SW2/)
})

test('TMDS62LEVM splits backup across two banks and uses only SW3 for four-pin modes', () => {
  const id = 'tmds62levm'
  const { presets } = configs[id]
  const full = bootFields(id, presets, ['11000010', '0000', '0100'])
  assert.deepEqual(full.backup.find((o) => o.label === 'microSD').bits, ['11000010', '1100', '0110'])
  const bits = ['10110101', '0101', '1110']
  assert.ok(reducedMode(id, bits))
  assert.deepEqual(decodeBoot(id, bits), { primary: 'microSD', backup: 'UART' })
  const fields = bootFields(id, presets, bits)
  assert.equal(fields.backup, undefined)
  assert.equal(fields.clock[0].label, '25 MHz')
  assert.ok(fields.primary.every((o) => o.bits[0] === bits[0] && o.bits[2] === bits[2]))
  assert.match(decodeBoot(id, ['00000000', '0010', '0000']).warning, /reserved/i)
})

test('Four-switch kits retain switch 4 and decode SK-AM69 revision-specific settings', () => {
  const id = 'sk-am69'
  for (const [code, e4, e2b] of [
    ['010', 'Ethernet', 'USB0 DFU'],
    ['011', 'eMMC', 'PCIe'],
    ['110', 'USB', 'USB1 DFU'],
  ]) {
    for (const [revision, expected] of [
      ['E4', e4],
      ['E2B', e2b],
    ]) {
      const presets = bootPresets(configs[id], revision)
      const bits = [code + '1']
      assert.equal(decodeBoot(id, bits, revision).primary, expected)
      assert.equal(presets.find((p) => p.bits[0] === code + '0').primary, expected)
      const fields = bootFields(id, presets, bits)
      assert.ok(fields.primary.every((o) => o.bits[0].endsWith('1')))
      assert.equal(fields.clock[0].label, '19.2 MHz')
    }
  }
  assert.match(decodeBoot('sk-tda4vm', ['0101']).warning, /SW1.4/)
  assert.equal(decodeBoot('sk-tda4vm', ['0100']).warning, undefined)
  assert.equal(decodeBoot('sk-am68', ['0110']).primary, 'Reserved')
  assert.equal(decodeBoot('sk-am68', ['1100']).primary, 'Unknown')
})

test('SK-AM62A uses two reversed switch banks and the 0.75 V USB presets', () => {
  const id = 'sk-am62a'
  const { banks, presets } = configs[id]
  assert.deepEqual(banks.map((b) => b.id), ['SW2', 'SW3'])
  assert.ok(banks.every((b) => b.axis === 'horizontal' && b.reverse && b.on === 'bottom'))
  const dfu = ['11001010', '01000000']
  assert.equal(decodeBoot(id, dfu).primary, 'USB DFU')
  assert.equal(decodeBoot(id, flipSwitch(dfu, 1, 0)).primary, 'USB MSC')
  assert.match(decodeBoot(id, flipSwitch(dfu, 1, 1)).warning, /voltage/)
  assert.equal(bootFields(id, presets, dfu).clock.length, 6)
})

test('BeagleBoard models distinguish boot buttons from fixed boot orders', () => {
  const expected = {
    beaglebadge: ['SW2 · SELECT', ['OSPI flash', 'UART'], ['microSD', 'USB DFU']],
    'beaglebone-ai64': ['SW1 · BOOT', ['eMMC', 'microSD'], ['microSD', 'microSD']],
    beagleplay: ['SW3 · USR', ['eMMC', 'UART'], ['microSD', 'USB DFU']],
    pocketbeagle2: ['SW1 · USER', ['microSD', 'USB DFU'], ['microSD', 'UART']],
    pocketbeagle: [undefined, ['SPI0', 'microSD → USB0 → UART0']],
    'beaglebone-ai': [undefined, ['USB', 'microSD → eMMC']],
    'beagley-ai': [undefined, ['microSD', 'Ethernet']],
  }
  for (const [id, [button, ...orders]] of Object.entries(expected)) {
    const config = configs[id]
    assert.deepEqual(config.banks, [], id)
    assert.equal(config.button, button, id)
    const clocks = { 'beaglebone-ai64': '19.2 MHz', 'beaglebone-ai': '20 MHz', pocketbeagle: '24 MHz' }
    assert.equal(config.clock, clocks[id] || '25 MHz', id)
    assert.ok(
      config.presets.every((p) => !p.bits),
      id,
    )
    assert.deepEqual(
      config.presets.map((p) => [p.primary, p.backup]),
      orders,
      id,
    )
  }
})
