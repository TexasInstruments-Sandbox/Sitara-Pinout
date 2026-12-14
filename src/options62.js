import { decode62 } from './decode62.js'

// EVM switch encodings in SPRUJ40F Table 2-21, SPRUJ51C Table 2-20,
// SPRUJA1A Table 2-16, SPRUJA2B Table 2-19, SPRUJ66D §2.2.6.15 and SPRUJG8B Table 2-6.
// Only 25 MHz matches the oscillator fitted to these boards.
const clocks = ['19.2 MHz', '20 MHz', '24 MHz', '25 MHz', '26 MHz', '27 MHz']
const lsbFirst = (value, width) => [...value.toString(2).padStart(width, '0')].reverse().join('')

export function options62(id, bits) {
  const am62l = id === 'tmds62levm'
  if (!am62l && !['sk-am62b', 'sk-am62-sip', 'sk-am62-lp', 'sk-am62a', 'sk-am62p'].includes(id)) return {}
  const widths = am62l ? [8, 4, 4] : [8, 8]
  if (
    !Array.isArray(bits) ||
    bits.length !== widths.length ||
    widths.some((n, i) => bits[i]?.length !== n || !/^[01]+$/.test(bits[i]))
  )
    return {}

  // In four-pin mode the SW3 preset selects the entire boot order and PLL.
  if (am62l && bits[1].slice(2) !== '00') {
    const label = decode62(id, bits).primary === 'Reserved' ? 'Reserved' : '25 MHz'
    return { clock: [{ label, bits: [...bits], selected: true }] }
  }

  // SPRUIV7D and SPRUJ83E Tables 5-5, SPRUJB4A Table 5-6.
  // B13 selects USB role, Ethernet interface or MMC port. On TMDS62LEVM
  // B10–11 are on SW2.3–4 and B12–13 on SW3.1–2 in the displayed order.
  const codes = [0, 3, 13, 5, 9, 1, ...(am62l ? [] : [4, 12]), 6, ...(am62l ? [] : [7])]
  const current = am62l ? bits[2].slice(2) + bits[1].slice(0, 2) : bits[1].slice(2, 6)
  const backup = codes.map((code) => {
    const field = lsbFirst(code, 4)
    const next = am62l
      ? [bits[0], field.slice(2) + bits[1].slice(2), bits[2].slice(0, 2) + field.slice(0, 2)]
      : [bits[0], bits[1].slice(0, 2) + field + bits[1].slice(6)]
    const label = code === 4 ? 'Ethernet RGMII' : decode62(id, next).backup
    return { label, bits: next, selected: field === current }
  })

  const clock = []
  for (const [code, label] of clocks.entries()) {
    if (id !== 'sk-am62p' && id !== 'sk-am62a' && (code < 2 || code > 4)) continue
    const field = lsbFirst(code, 3)
    clock.push({
      label,
      bits: [field + bits[0].slice(3), ...bits.slice(1)],
      selected: bits[0].startsWith(field),
    })
  }

  // Preserve a nonstandard manual setting until the user actively changes it.
  if (!backup.some((o) => o.selected)) {
    const label = decode62(id, bits).backup + ' · ' + [...current].reverse().join('')
    backup.push({ label, bits: [...bits], selected: true })
  }
  if (!clock.some((o) => o.selected)) {
    const label = 'Reserved · ' + [...bits[0].slice(0, 3)].reverse().join('')
    clock.push({ label, bits: [...bits], selected: true })
  }
  return { backup, clock }
}
