import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

// Load JSX through Vite without listening on a port or watching the working tree.
const vite = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  oxc: { jsx: { runtime: 'automatic' } },
})
after(() => vite.close())
const { Mux } = await vite.ssrLoadModule('/src/Mux.jsx')

function contact(board, header, n) {
  const data = JSON.parse(readFileSync(new URL('../src/data/' + board + '.json', import.meta.url)))
  return data.headers.find((h) => h.id === header).pins.find((p) => p.n === n)
}

function table(pin, filter) {
  const html = renderToStaticMarkup(createElement(Mux, { pin, filter }))
  const rows = [...html.matchAll(/<tr>(.*?)<\/tr>/g)].map(([, row]) =>
    [...row.matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g)].map(([, cell]) => cell.replace(/<[^>]*>/g, '')),
  )
  return { html, headings: rows[0], rows: rows.slice(1) }
}

test('PocketBeagle 2 shows both GPIOs in mode 7 and aligns sparse rows by mode', () => {
  const { headings, rows, html } = table(contact('pocketbeagle2', 'P2', 1), 'GPIO')
  assert.match(headings[1], /Ball B20.*GPIO1_11.*VDDSHV0.*3.3 V/)
  assert.match(headings[2], /Ball AD24.*GPIO0_86.*VDDSHV2.*3.3 V/)
  assert.deepEqual(
    rows.map(([mode]) => mode),
    ['0', '1', '2', '7', '8'],
  )
  assert.deepEqual(rows[0], ['0', 'MCASP0_ACLKX', 'MDIO0_MDC'])
  assert.deepEqual(rows[1], ['1', 'SPI2_CS1', '—'])
  assert.deepEqual(rows[3], ['7', 'Matches GPIO filter. GPIO1_11', 'Matches GPIO filter. GPIO0_86'])
  assert.equal(html.match(/class="mux-match"/g).length, 2)
  assert.match(html, /aria-label="Copy MDIO0_MDC"/)
})

test('BeagleBone AI-64 keeps the dedicated ADC off the digital pad and out of mode 0', () => {
  const { headings, rows } = table(contact('beaglebone-ai64', 'P9', 33))
  assert.match(headings[1], /Ball K24.*WKUP_GPIO0_72.*VDDA_ADC0.*1.8 V/)
  assert.match(headings[2], /Ball AC28.*GPIO0_50.*VDDSHV1.*3.3 V/)
  assert.deepEqual(rows[0], ['Input only', 'WKUP_GPIO0_72', '—'])
  assert.deepEqual(rows[1], ['Fixed', 'Header signal. MCU_ADC0_AIN4', '—'])
  assert.deepEqual(rows[2], ['6', '—', 'MCAN9_TX'])
})

test('A shared supply applies to both balls', () => {
  const { headings } = table(contact('pocketbeagle2', 'P1', 10))
  for (const heading of headings.slice(1)) assert.match(heading, /VDDSHV0.*3.3 V/)
})

test('SK-AM68 lists the same SPI signal under both mux numbers', () => {
  const { rows } = table(contact('sk-am68', 'J3', 19))
  assert.deepEqual(rows, [
    ['0', 'Header signal. MCU_SPI1_D0'],
    ['1', 'Header signal. MCU_SPI1_D0'],
    ['7', 'WKUP_GPIO0_1'],
  ])
})

test('Mux assignments have unique slots except for the shared AM335x U16 mode', async () => {
  const { readdirSync } = await import('node:fs')
  const dir = new URL('../src/data/', import.meta.url)
  for (const file of readdirSync(dir)) {
    const board = JSON.parse(readFileSync(new URL(file, dir), 'utf8'))
    for (const header of board.headers)
      for (const pin of header.pins) {
        if (!pin.mux) continue
        const name = board.id + '/' + header.id + '/' + pin.n
        const balls = pin.ball.split(' / ')
        assert.ok(pin.supply && pin.padVoltage, name)
        const slots = new Map()
        for (const [signal, mode] of [
          ...Object.entries(pin.mux),
          ...Object.entries(pin.additionalModes || {}),
        ]) {
          const ball = pin.pads?.[signal] || pin.ball
          assert.ok(balls.includes(ball), name + ' ' + signal)
          assert.ok(Number.isInteger(mode) && mode >= 0 && mode <= 15, name)
          const key = ball + ' ' + mode
          if (slots.has(key)) {
            assert.equal(board.soc, 'AM3358', name)
            assert.equal(key, 'U16 3', name)
            assert.deepEqual([slots.get(key), signal].sort(), ['MMC2_DAT7', 'RMII2_CRS_DV'])
          }
          slots.set(key, signal)
        }
        if (balls.length > 1) {
          const { html } = table(pin)
          for (const signal of Object.keys(pin.pads))
            assert.ok(html.includes('aria-label="Copy ' + signal + '"'), name + ' ' + signal)
        }
      }
  }
})

test('AM335x U16 shows both hardware choices for the same numbered mode', () => {
  const data = JSON.parse(readFileSync(new URL('../src/processors/am335.json', import.meta.url)))
  const { html } = table({ ball: 'U16', label: 'GPMC_A9', mux: data.balls.U16 })
  const mode = html.match(/<tr><th scope="row">3<\/th>(.*?)<\/tr>/)[1]
  assert.match(mode, /aria-label="Copy mmc2_dat7"/)
  assert.match(mode, /aria-label="Copy rmii2_crs_dv"/)
})

test('An InHand board alias highlights its actual processor function unless filtered', () => {
  const board = JSON.parse(readFileSync(new URL('../src/partners/maps/mo-68a-inhand-am68.json', import.meta.url)))
  const pin = board.headers[0].pins.find((p) => p.label === 'SPI5_MISO')
  const unfiltered = table(pin)
  assert.deepEqual(unfiltered.rows.find(([mode]) => mode === '11'), ['11', 'Header signal. SPI5_D1'])
  assert.match(table(pin, 'GPIO').html, /Matches GPIO filter/)
  assert.doesNotMatch(table(pin, 'GPIO').html, /Header signal\./)
})

test('USB1 can route UART3 independently of the PocketBeagle pad mux', () => {
  const { rows } = table(contact('pocketbeagle', 'P1', 9), 'UART')
  assert.deepEqual(rows[0], ['0', 'USB1_DM'])
  assert.deepEqual(rows[1], ['USB PHY', 'Matches UART filter. UART3_RXDMatches UART filter. UART3_TXD'])
})
