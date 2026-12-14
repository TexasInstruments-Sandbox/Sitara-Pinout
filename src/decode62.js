// AM62L alone can ignore BOOTMODE[11:0] and use SW3 as a four-bit selector.
// SPRUJB4A Table 5-7 lists the actual ROM words, including default eFuse
// slots 6 and 7. Values 0–3 use all sixteen switches, 4–5 are reserved.
const reduced = {
  6: ['Development boot', 'None'],
  7: ['USB MSC', 'UART'],
  8: ['eMMC', 'USB DFU'],
  9: ['QSPI', 'UART'],
  10: ['microSD', 'UART'],
  11: ['eMMC', 'microSD'],
  12: ['Serial NAND', 'UART'],
  13: ['xSPI', 'UART'],
  14: ['UART', 'microSD'],
  15: ['USB DFU', 'microSD'],
}

// Field definitions in SPRUJ40F §2.1.6.16, SPRUJ51C §2.19, SPRUJA1A §2.20,
// SPRUJA2B §2.22, SPRUJ66D §2.2.6.15 and SPRUJG8B §2.4.
// Bank strings start at switch 1 (LSB).
export function decode62(id, bits) {
  const am62l = id === 'tmds62levm'
  const am62a = id === 'sk-am62a'
  const lowPower = id === 'sk-am62-lp' || am62a
  const sip = id === 'sk-am62-sip'
  const am62p = id === 'sk-am62p'
  const widths = am62l ? [8, 4, 4] : [8, 8]
  if (
    !Array.isArray(bits) ||
    bits.length !== widths.length ||
    widths.some((n, i) => bits[i]?.length !== n || !/^[01]+$/.test(bits[i]))
  ) {
    return { primary: 'Unknown', backup: 'Unknown', warning: 'Check the number of switches in each bank.' }
  }

  // Photo order on TMDS62LEVM is SW4 (0–7), SW3 (12–15), SW2 (8–11).
  const switches = am62l ? bits[0] + bits[2] + bits[1] : bits.join('')
  const word = parseInt([...switches].reverse().join(''), 2)
  if (am62l && word >> 14) {
    const pair = reduced[word >> 12]
    return pair
      ? { primary: pair[0], backup: pair[1] }
      : { primary: 'Reserved', backup: 'Reserved', warning: 'SW3 selects a reserved four-pin setting.' }
  }

  const device = (word >> 3) & 15
  const config = (word >> 7) & 7
  const fallback = (word >> 10) & 7
  const option = (word >> 13) & 1
  const mmc = config & 4 ? 'microSD' : 'eMMC (UDA)'
  const primary = [
    'Serial NAND',
    'OSPI',
    'QSPI',
    'SPI',
    am62l ? 'Reserved' : 'Ethernet RGMII',
    am62l ? 'Reserved' : 'Ethernet RMII',
    am62l ? 'Reserved' : 'I²C',
    'UART',
    config & 1 ? mmc + ' (raw)' : mmc,
    'eMMC',
    config & 2 ? 'USB MSC' : 'USB DFU',
    'GPMC NAND',
    am62l ? 'Reserved' : 'GPMC NOR',
    am62l ? 'Fast xSPI' : 'Reserved',
    'xSPI',
    config & 1 ? 'No boot' : 'Development boot',
  ][device]
  const backup = [
    'None',
    option ? 'USB MSC' : 'USB DFU',
    'Reserved',
    'UART',
    am62l ? 'Reserved' : option ? 'Ethernet RMII' : 'Ethernet',
    option ? 'microSD' : 'eMMC (UDA)',
    'SPI',
    am62l ? 'Reserved' : 'I²C',
  ][fallback]

  const warnings = []
  if ((word & 7) !== 3)
    warnings.push('The board uses 25 MHz. Set switches 1–3 of the first bank to ON, ON, OFF.')
  if (word >> 14) warnings.push('BOOTMODE[15:14] are reserved. Set both to OFF.')
  if (primary === 'Reserved' || backup === 'Reserved') warnings.push('This device selection is reserved.')
  if (option && ![1, 4, 5].includes(fallback)) warnings.push('BOOTMODE[13] is reserved for this backup.')

  // Reserved bits in the three primary options. Keep both documented eMMC
  // settings and both AM62L GPMC NAND timing examples valid.
  const spiMask = am62l || am62p || am62a ? 6 : 4
  const mask = [
    4,
    spiMask,
    spiMask,
    4,
    sip ? 0 : 6,
    1,
    2,
    7,
    2,
    6,
    am62l ? 4 : 0,
    am62l ? 6 : 7,
    7,
    7,
    0,
    am62l || sip ? 6 : 4,
  ][device]
  if (primary !== 'Reserved' && config & mask) warnings.push('A reserved primary option is ON.')
  if (device === 10 && !am62l && Boolean(config & 4) !== lowPower)
    warnings.push('Check the USB boot voltage against the fitted core supply.')
  if (device === 0 && !lowPower && !am62l) warnings.push('The standard board has OSPI NOR flash.')
  if ((device === 5 || (fallback === 4 && option)) && !am62l)
    warnings.push('The onboard Ethernet PHY uses RGMII.')
  if ((device === 11 && !am62p && !am62l) || (device === 12 && !am62l))
    warnings.push('The standard board has no matching GPMC flash.')
  return { primary, backup, ...(warnings.length && { warning: warnings.join(' ') }) }
}
