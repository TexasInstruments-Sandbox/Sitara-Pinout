import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { screenRows, rotateRect } from '../src/layout.js'
import { filterBoards, matchedField, rows, supports, modesFor, pinTypes } from '../src/pins.js'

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
      const [l, t, r, b] =
        photos[board.id].markers[id] ||
        photos[board.id + '-rear']?.markers[id] ||
        photos[board.id + '-front'].markers[id]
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

test('UART highlights every candidate on SK-AM62B J3, including flow control, translated and PRU lines', () => {
  const { pins } = header('sk-am62b', 'J3')
  assert.deepEqual(
    pins.filter((p) => supports(p, 'UART')).map((p) => p.n),
    [3, 5, 8, 10, 12, 15, 16, 18, 22, 27, 28, 33, 35, 36, 38, 40],
  )
  assert.deepEqual(modesFor(pins[2], 'UART'), ['UART4_TXD'])
  assert.deepEqual(modesFor(pins[7], 'UART'), ['UART5_TXD', 'UART1_RIn', 'PR0_UART0_TXD'])
  assert.deepEqual(modesFor(pins[21], 'UART'), ['UART5_TXD'])
  assert.deepEqual(modesFor(pins[21], 'I2C'), [])
  assert.equal(matchedField(pins[21], header('sk-am62b', 'J3'), 'vddshv1'), 'VDDSHV1')
})

test('Peripheral filters cover both pads, dedicated analog inputs, translated and buffered signals', () => {
  const contact = (b, h, n) => header(b, h).pins.find((p) => p.n === n)
  const pair = contact('pocketbeagle2', 'P2', 1)
  assert.deepEqual(modesFor(pair, 'GPIO'), ['GPIO1_11', 'GPIO0_86'])
  assert.deepEqual(modesFor(pair, 'PWM'), ['ECAP2_IN_APWM_OUT'])
  assert.deepEqual(modesFor(pair, 'Audio'), ['MCASP0_ACLKX'])
  assert.deepEqual(modesFor(contact('beagleplay', 'J7', 1), 'Analog'), ['AIN2'])
  assert.deepEqual(modesFor(contact('beagleplay', 'J18', 3), 'GPIO'), ['MCU_GPIO0_18'])
  assert.deepEqual(modesFor(contact('beaglebone-ai64', 'P9', 33), 'CAN'), ['MCAN9_TX'])
  assert.deepEqual(modesFor(contact('beagley-ai', 'J14', 16), 'UART'), ['MCU_UART0_CTSn'])
  assert.equal(supports({ alt: ['HAT GPIO 4'], mux: { MAIN_ERRORn: 0 } }, 'GPIO'), false)
  assert.equal(supports({ mux: { MAIN_ERRORn: 0 } }, 'Analog'), false)
  assert.equal(header('beagley-ai', 'J14').pins.filter((p) => supports(p, 'SPI')).length, 18)
  for (const board of boards)
    for (const h of board.headers)
      for (const p of h.pins) {
        for (const signal of Object.keys(p.mux || {})) {
          if (signal.includes('UART')) assert.ok(modesFor(p, 'UART').includes(signal), signal)
          if (board.soc === 'TDA4VM') assert.doesNotMatch(signal, /^PRG[01]_/)
        }
      }
})

test('Physical orientation keeps the axes of each top-down connector and the diagram aligned', () => {
  for (const board of boards)
    for (const h of board.headers) {
      const grid = screenRows(h)
      assert.deepEqual(
        grid
          .flat()
          .map((p) => p.n)
          .sort(),
        h.pins.map((p) => p.n).sort(),
      )
      if (['sk-am68', 'sk-am69'].includes(board.id)) {
        assert.ok(!h.view?.turn)
        continue
      }
      const source = [photos[board.id], photos[board.id + '-rear'], photos[board.id + '-front']].find(
        (photo) => photo?.markers[h.id],
      )
      assert.equal(h.view?.turn, undefined)
      const angle = source.turn || 0
      const [l, t, r, b] = rotateRect(source.markers[h.id], angle)
      assert.ok(l >= 0 && r <= 1 && l < r && t >= 0 && b <= 1 && t < b)
      const sideways = Math.abs(angle) === 90
      const w = (r - l) * (sideways ? source.height : source.width)
      const height = (b - t) * (sideways ? source.width : source.height)
      if (h.layout === 'sequential') continue
      if (h.view?.horizontal) assert.ok(w > height, board.id + ' ' + h.id)
      else assert.ok(height > w, board.id + ' ' + h.id)
    }
  const top = (slug, ref) => screenRows(header(slug, ref))[0].map((p) => p.n)
  for (const [id, ref, last] of [
    ['sk-am62a', 'J3', 40],
    ['sk-am62a', 'J8', 28],
    ['pocketbeagle', 'P1', 36],
    ['pocketbeagle', 'P2', 36],
  ]) {
    assert.deepEqual(top(id, ref), Array.from({ length: last / 2 }, (_, i) => 2 * i + 2))
  }
  for (const ref of ['P8', 'P9']) {
    assert.deepEqual(top('beaglebone-ai', ref), Array.from({ length: 23 }, (_, i) => 45 - i * 2))
  }
  assert.deepEqual(top('beaglebone-ai', 'J92'), [1, 2, 3])
  assert.deepEqual(top('pocketbeagle2', 'P2'), [2, 1])
  assert.deepEqual(top('beagley-ai', 'J14'), [1, 2])
  assert.deepEqual(top('beaglebone-ai64', 'P9'), ['E1', 'E2'])
  assert.deepEqual(top('beagleplay', 'J21'), [9, 8])
  assert.deepEqual(top('beaglebadge', 'J20-J21'), [8, 7, 6, 5, 4, 3, 2, 1])
  assert.deepEqual(top('beagleplay', 'J7'), [1])
  assert.deepEqual(top('beagleplay', 'J18'), [4])
  assert.deepEqual(top('tmds62levm', 'J11'), ['A05', 'A04', 'A03', 'A02', 'A01'])
  assert.deepEqual(top('tmds64evm', 'J2').slice(0, 3), ['E30', 'E29', 'E28'])
})

test('SK-AM68 CAN locator follows the PROC125E2 assembly with each pin 1 on the left', () => {
  const board = boards.find((b) => b.id === 'sk-am68')
  assert.deepEqual(board.canHeaders, ['J1', 'J2', 'J5', 'J6'])
  for (const ref of board.canHeaders) {
    assert.deepEqual(screenRows(header(board.id, ref)).map((row) => row.map((pin) => pin.n)), [[1, 2, 3]])
  }
})

test('TMDS64EVM stays in landscape with Ethernet on the left', () => {
  assert.equal(photos.tmds64evm.turn || 0, 0)
  const range = (n, start = 1, step = 1) => Array.from({ length: n }, (_, i) => start + step * i)
  const edges = {
    J1: [range(12, 2, 2), range(12, 1, 2)],
    J2: ['E', 'A'].map((letter) => range(30, 30, -1).map((n) => letter + n)),
    J3: [range(10, 2, 2), range(10, 1, 2)],
    J4: [range(5), range(5)],
    J5: [
      [3, 2, 1],
      [3, 2, 1],
    ],
    J7: [
      [1, 2],
      [9, 10],
    ],
    J25: [range(10, 19, -2), range(10, 20, -2)],
    J31: [range(3), range(3)],
    J32: [range(3), range(3)],
  }
  for (const [ref, expected] of Object.entries(edges)) {
    const h = header('tmds64evm', ref)
    assert.equal(h.view?.turn, undefined, ref)
    const grid = screenRows(h)
    assert.deepEqual(
      [grid[0], grid.at(-1)].map((row) => row.map((pin) => pin.n)),
      expected,
      ref,
    )
  }
})

test('BeagleBadge GPIO positions run continuously from J28 to J27', () => {
  const h = header('beaglebadge', 'J28-J27')
  assert.equal(h.view.turn, undefined)
  assert.deepEqual(screenRows(h), [h.pins])
  assert.deepEqual(
    h.pins.map((p) => p.n),
    Array.from({ length: 30 }, (_, i) => i + 1),
  )
  assert.deepEqual(
    [0, 14, 15, 29].map((i) => h.pins[i].contact),
    ['J28.1', 'J28.15', 'J27.1', 'J27.15'],
  )
  assert.equal(matchedField(h.pins[15], h, 'J27.1'), 'J27.1')
  assert.equal(h.pins[15].voltage, '3.3 V')
  assert.equal(h.pins[16].voltage, '1.8 V')
})

test('Pin badges include the primary family and every alternate family exactly once', () => {
  assert.deepEqual(pinTypes(header('sk-am62b', 'J3').pins[2]), ['I2C', 'GPIO', 'UART', 'Audio'])
  assert.deepEqual(pinTypes(header('pocketbeagle2', 'P2').pins[0]), ['PWM', 'GPIO', 'SPI', 'Audio'])
  assert.deepEqual(pinTypes(header('sk-am62b', 'J3').pins[0]), ['Power'])
})

test('All board and catalog images are WebP cutouts with an alpha channel', () => {
  for (const name of [
    ...Object.keys(photos).map((id) => 'boards/' + id),
    ...boards.map((b) => 'catalog/' + b.id),
  ]) {
    const webp = read('public/' + name + '.webp')
    // Extended WebP stores the alpha feature in bit 4 of its VP8X flags.
    assert.equal(webp.toString('ascii', 12, 16), 'VP8X', name)
    assert.ok(webp[20] & 0x10, name)
  }
})

test('JTAG headers identify the target voltage, keyed positions and physical orientations', () => {
  const jt = boards.flatMap((b) => b.headers.filter((h) => h.name.includes('JTAG')))
  assert.equal(jt.length, 22)
  assert.equal(jt.flatMap((h) => h.pins).length, 331)
  for (const h of jt) {
    assert.ok(h.pins.some((p) => p.type === 'JTAG'))
    if (h.view.style === 'staggered') {
      assert.ok(h.pins.every((p) => p.type === 'JTAG' && p.voltage === '3.3 V'))
      continue
    }
    assert.ok(h.pins.some((p) => p.type === 'Power' && ['1.8 V', '3.3 V'].includes(p.voltage)))
    if (h.view.style === 'cti') {
      assert.equal(h.pins[4].label, 'VTref')
      assert.equal(h.pins[5].label.toLowerCase(), 'key')
      assert.equal(h.pins[5].type, 'NC')
    }
  }
  for (const [board, ref, firstRow] of [
    ['sk-am62a', 'J19', [19, 17, 15, 13, 11, 9, 7, 5, 3, 1]],
    ['beaglebone-ai', 'P2', [1, 2]],
    ['sk-am62b', 'J17', [20, 19]],
    ['tmds62levm', 'J10', [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]],
    ['beagleplay', 'J19', [6, 5]],
    ['beagleplay', 'J11', [1, 10]],
    ['pocketbeagle2', 'J1', [5, 4, 3, 2, 1]],
    ['beaglebone-ai64', 'J11', [10, 9, 8, 7, 6]],
    ['beagley-ai', 'J3', [1, 10]],
    ['beaglebadge', 'J29', [1, 2, 3, 4, 5, 6, 7, 8]],
  ])
    assert.deepEqual(
      screenRows(header(board, ref))[0].map((p) => p.n),
      firstRow,
    )
  assert.equal(header('beagleplay', 'J19').pins[0].voltage, '1.8 V')
  assert.equal(header('beagleplay', 'J11').pins[0].voltage, '3.3 V')
})

test('Every board has a verified image for each side', () => {
  const assets = { ...photos, ...JSON.parse(read('src/faces.json')) }
  for (const b of boards) {
    const id = b.id
    const asset = id + (id === 'pocketbeagle2' ? '-front' : '-rear')
    const file = read('public/boards/' + asset + '.webp')
    assert.equal(createHash('sha256').update(file).digest('hex'), assets[asset].sha256, asset)
    assert.ok(file[20] & 0x10, asset)
  }
})

test('PRU matches direct I/O on each pad, including older R30/R31 and unnumbered modes', () => {
  const p2 = header('pocketbeagle2', 'P2')
  const pin = p2.pins.find((p) => p.n === 2)
  assert.deepEqual(modesFor(pin, 'PRU'), ['PR0_PRU1_GPO0', 'PR0_PRU1_GPI0', 'PR0_PRU0_GPO8', 'PR0_PRU0_GPI8'])
  assert.ok(pinTypes(pin).includes('PRU'))
  assert.equal(matchedField(pin, p2, 'PRU'), 'PR0_PRU1_GPO0')
  assert.equal(p2.pins.filter((p) => supports(p, 'PRU')).length, 19)
  assert.equal(header('tmds64evm', 'J2').pins.filter((p) => supports(p, 'PRU')).length, 40)
  for (const signal of ['pr1_pru0_pru_r30_8', 'PR1_PRU1_PRU_R31_16', 'PRG0_PRU1GPO7', 'PR0_PRU0_GPI10']) {
    assert.ok(supports({ alt: [signal] }, 'PRU'), signal)
  }
  assert.equal(supports(header('sk-am62-lp', 'J11').pins[6], 'PRU'), false)
  assert.deepEqual(modesFor({ label: 'PRG0_PRU0_GPIO10' }, 'PRU'), ['PRG0_PRU0_GPIO10'])
  assert.deepEqual(modesFor({ label: 'MCASP5_AA4 (PR2_PRU1_GPO4)' }, 'PRU'), ['PR2_PRU1_GPO4'])
  for (const signal of ['PRU_DETECT', 'VCC3V3_PRU', 'PRU_RESETz', 'PRG1_PWM2_A', 'PR0_UART0_RXD']) {
    assert.equal(supports({ label: signal, alt: [signal] }, 'PRU'), false, signal)
  }
})

test('SK-AM62A production links isolate unused routes and retain the alternate UART signals', () => {
  const expansion = header('sk-am62a', 'J3').pins
  const mcu = header('sk-am62a', 'J8').pins
  assert.equal(expansion[29].type, 'NC')
  assert.equal(expansion[29].mux, undefined)
  assert.equal(mcu[4].ball, undefined)
  assert.equal(mcu[9].ball, 'D7')
  assert.equal(mcu[9].mux.MCU_GPIO0_15, 7)
  assert.deepEqual(modesFor(expansion[37], 'UART'), ['UART1_RTSn', 'UART6_TXD'])
  assert.deepEqual(modesFor(expansion[31], 'PRU'), [])
})

test('PocketBeagle USB1 routes and both AM5729 PRU pads are filterable', () => {
  const p1 = header('pocketbeagle', 'P1')
  for (const n of [9, 11]) {
    const pin = p1.pins[n - 1]
    assert.equal(matchedField(pin, p1, 'UART3_RXD'), 'UART3_RXD')
    assert.deepEqual(modesFor(pin, 'UART').sort(), ['UART3_RXD', 'UART3_TXD'])
  }
  const shared = header('beaglebone-ai', 'P9').pins[10]
  assert.equal(shared.ball, 'B19 / B8')
  assert.deepEqual(modesFor(shared, 'PRU'), [
    'PR2_PRU0_GPI14',
    'PR2_PRU0_GPO14',
    'PR2_PRU0_GPI14 (B8)',
    'PR2_PRU0_GPO14 (B8)',
  ])
})
