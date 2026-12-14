import { decode64 } from './decode64.js'

// SPRUIY9C Table 2-10 and SPRUJ63D Table 2-9 list the PLL encodings.
// Both boards supply 25 MHz. decode64 flags every other clock selection.
const clocks = ['19.2 MHz', '20 MHz', '24 MHz', '25 MHz', '26 MHz', '27 MHz']

export function options64(id, bits) {
  if (!Array.isArray(bits)) return {}
  if (['sk-am68', 'sk-am69', 'sk-tda4vm'].includes(id)) {
    if (bits.length !== 1 || !/^[01]{4}$/.test(bits[0])) return {}
    // MCU_BOOTMODE[2:0] is fixed at 000 on PROC131E2 sheet 12,
    // PROC154E4 sheet 17 and PROC112A1/B sheet 13 respectively.
    return { clock: [{ label: '19.2 MHz', bits: [...bits], selected: true }] }
  }

  const sk = id === 'sk-am64b'
  if (!sk && id !== 'tmds64evm') return {}
  if (bits.length !== 2 || !bits.every((s) => /^[01]{8}$/.test(s))) return {}

  // Work in BOOTMODE[15:0] order. The EVM wires both banks in reverse
  // relative to the SK, including which end of the word SW2 controls.
  const orient = (str) => (sk ? str : [...str].reverse().join(''))
  const word = parseInt(orient(bits.join('')), 2)
  function field(shift, mask, value) {
    const updated = (word & ~(mask << shift)) | (value << shift)
    const physical = orient(updated.toString(2).padStart(16, '0'))
    return [physical.slice(0, 8), physical.slice(8)]
  }

  // SPRUIM2K Tables 4-5, 4-16, 4-18, 4-23 and 4-26. The high bit
  // selects the USB role, Ethernet interface or MMC port. The EVM
  // reserves Ethernet, per SPRUJ63D Table 2-12.
  const backupCode = (word >> 10) & 15
  const codes = [0, 3, 13, 5, 9, 1, ...(sk ? [4, 12] : []), 6, 7]
  const backup = codes.map((code) => {
    const next = field(10, 15, code)
    return { label: decode64(id, next).backup, bits: next, selected: backupCode === code }
  })
  // Retain manual settings with reserved bits so the user can see the
  // exact selection and still choose its standard equivalent to clear it.
  if (!codes.includes(backupCode)) {
    const label = decode64(id, bits).backup + ' · ' + backupCode.toString(2).padStart(4, '0')
    backup.push({ label, bits: [...bits], selected: true })
  }

  const clockCode = word & 7
  const clock = clocks.map((label, code) => ({
    label,
    bits: field(0, 7, code),
    selected: clockCode === code,
  }))
  if (sk) clock.push({ label: 'No PLL', bits: field(0, 7, 7), selected: clockCode === 7 })
  if (clockCode === 6 || (!sk && clockCode === 7)) {
    clock.push({ label: 'Reserved · ' + clockCode.toString(2), bits: [...bits], selected: true })
  }
  return { backup, clock }
}
