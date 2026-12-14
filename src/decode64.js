import am68 from './boot/sk-am68.json' with { type: 'json' }
import am69 from './boot/sk-am69.json' with { type: 'json' }
import tda4vm from './boot/sk-tda4vm.json' with { type: 'json' }

// These starter kits use a three-switch selector, not the AM64x BOOTMODE word.
// The tables specify a primary device only. Switch 4 is separate from the selector.
const selectors = { 'sk-am68': am68, 'sk-am69': am69, 'sk-tda4vm': tda4vm }

function decodeSelector(board, switches, revision) {
  const code = switches.slice(0, 3)
  const preset = board.presets.find((p) => p.bits[0].startsWith(code))
  const result = {
    primary: board.revisions?.[revision]?.[code] ?? preset?.primary ?? 'Reserved',
    backup: 'Not specified',
  }
  if (!preset) {
    if (code === '110') {
      result.primary = 'Unknown'
      result.warning = 'This setting is undocumented on SK-AM68.'
    } else {
      result.warning = 'This setting is reserved on SK-AM68.'
    }
  } else if (board === tda4vm && switches === '0101') {
    result.warning = 'USB Type-C boot requires host mode (DFP). Set SW1.4 to OFF.'
  }
  return result
}

export function decode64(id, bits, revision) {
  const board = selectors[id]
  const sk = id === 'sk-am64b'
  const valid =
    Array.isArray(bits) &&
    (board
      ? bits.length === 1 && /^[01]{4}$/.test(bits[0])
      : (sk || id === 'tmds64evm') && bits.length === 2 && bits.every((bank) => /^[01]{8}$/.test(bank)))
  if (!valid) {
    return { primary: 'Unknown', backup: 'Unknown', warning: 'Check the board and switch positions.' }
  }
  if (board) return decodeSelector(board, bits[0], revision)

  // SW2.1 through SW3.8 are BOOTMODE15..0 on PROC100, BOOTMODE0..15 on PROC101.
  // SPRUIM2K Tables 4-3 to 4-5 define the fields, §4.4 defines the device options.
  const switches = bits.join('')
  const word = parseInt(sk ? switches : [...switches].reverse().join(''), 2)
  const device = (word >> 3) & 15
  const config = (word >> 7) & 7
  const fallback = (word >> 10) & 7
  const option = (word >> 13) & 1
  const mmc = config & 4 ? 'microSD' : 'eMMC (user area)'
  const primary = [
    'Reserved',
    'OSPI',
    'QSPI',
    'SPI',
    sk ? 'Ethernet RGMII' : 'Reserved',
    sk ? 'Ethernet RMII' : 'Reserved',
    'I²C',
    'UART',
    config & 1 ? mmc + ' (raw)' : mmc,
    'eMMC',
    config & 2 ? 'USB host' : 'USB DFU',
    sk ? 'Reserved' : 'GPMC NAND',
    'GPMC NOR',
    'PCIe',
    config & 4 ? 'xSPI (SFDP)' : config & 1 ? 'xSPI (8D)' : 'xSPI (1S)',
    config & 1 ? 'No boot' : 'Development',
  ][device]
  const backup = [
    'None',
    option ? 'USB host' : 'USB DFU',
    'Reserved',
    'UART',
    sk ? (option ? 'Ethernet RMII' : 'Ethernet RGMII') : 'Reserved',
    option ? 'microSD' : 'eMMC (user area)',
    'SPI',
    'I²C',
  ][fallback]

  const warnings = []
  if ((word & 7) !== 3) {
    warnings.push(sk ? 'Set SW3.6–8 to OFF, ON, ON for 25 MHz.' : 'Set SW2.1–3 to ON, ON, OFF for 25 MHz.')
  }
  // SPRUIM2K §4.3.1.1 permits either level for reserved pins.
  if (word >> 14) warnings.push('BOOTMODE[15:14] are reserved.')
  if (primary === 'Reserved' || backup === 'Reserved')
    warnings.push('This device selection is reserved on this board.')
  if (option && ![1, 4, 5].includes(fallback)) warnings.push('BOOTMODE[13] is reserved for this backup.')
  const reserved = [0, 4, 4, 4, 2, 1, 2, 7, 2, 7, 4, 7, 7, 6, 0, 6][device]
  if (primary !== 'Reserved' && config & reserved) warnings.push('A reserved primary option is ON.')
  if (device === 10 && config & 1) warnings.push('The USB data lines are not swapped on this board.')
  if (sk && (primary.startsWith('eMMC') || backup.startsWith('eMMC')))
    warnings.push('SK-AM64B has no onboard eMMC.')
  if (sk && (primary === 'USB DFU' || backup === 'USB DFU'))
    warnings.push('J7 is a USB host port. J8 supplies power only.')
  if (primary === 'Ethernet RMII' || backup === 'Ethernet RMII') warnings.push('The onboard PHY uses RGMII.')
  if (primary.startsWith('GPMC')) warnings.push('The standard board has no matching GPMC flash.')
  if (sk && device === 13) warnings.push('SK-AM64B routes the SerDes lane to USB.')
  return { primary, backup, ...(warnings.length && { warning: warnings.join(' ') }) }
}
