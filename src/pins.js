import { visibleVariants } from './partners.js'

export const types = [
  'Power',
  'Ground',
  'GPIO',
  'PRU',
  'I2C',
  'SPI',
  'UART',
  'PWM',
  'Audio',
  'Analog',
  'CAN',
  'JTAG',
  'Other',
  'NC',
]

export function rows({ layout, pins }) {
  if (layout === 'single') return pins.map((p) => [p])
  if (layout === 'matrix') {
    // Samtec rows in the source run A1..A30, B1..B30, etc.
    return Array.from({ length: 30 }, (_, i) => pins.filter((p) => Number(p.n.slice(1)) === i + 1))
  }
  if (layout === 'parallel')
    return pins.slice(0, pins.length / 2).map((p, i) => [p, pins[i + pins.length / 2]])
  if (layout === 'sequential') return pins.slice(0, pins.length / 2).map((p, i) => [p, pins.at(-1 - i)])
  return Array.from({ length: pins.length / 2 }, (_, i) => pins.slice(i * 2, i * 2 + 2))
}

export const normalize = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

export function matchedField(pin, header, query) {
  const needle = normalize(query)
  if (!needle) return null
  if (
    [pin.n, 'pin' + pin.n, header.id + pin.n, header.id + 'pin' + pin.n].some((x) => normalize(x) === needle)
  )
    return pin.label
  if (needle === 'pru') return modesFor(pin, 'PRU')[0] || null
  if (pin.contact && normalize(pin.contact) === needle) return pin.contact
  if (/^\d+$/.test(needle)) return null
  const fields = [
    pin.label,
    pin.signal,
    pin.type,
    pin.gpio,
    pin.ball,
    pin.supply,
    pin.voltage,
    ...(pin.alt || []),
    ...(pin.phyFunctions || []),
    ...Object.keys(pin.mux || {}),
    ...Object.values(pin.pads || {}),
  ]
  return (
    fields.find((f) => f && normalize(f) === needle) || fields.find((f) => f && normalize(f).includes(needle))
  )
}

export function filterBoards(boards, vendor, query, showComingSoon = false) {
  const search = normalize(query)
  return boards.filter((b) => {
    if (vendor && b.vendor !== vendor) return false
    const variants = visibleVariants(b, showComingSoon)
    if (b.variants && !variants.length) return false
    return [
      b.name,
      b.id,
      b.vendor,
      b.soc,
      b.carrier || '',
      b.version ? b.name + ' ' + b.version : '',
      ...variants.map((v) => (v.version ? b.name + ' ' + v.version : v.carrier || '')),
      b.vendor === 'Texas Instruments' ? 'TI Sitara' : '',
    ].some((field) => normalize(field).includes(search))
  })
}

// Match peripheral names at component boundaries. For example PRG0_UART0_RXD
// is a UART signal, but MAIN_ERRORn is not an analog input.
const families = {
  // PRU direct I/O uses GPI/GPO on K3 and R30/R31 on earlier devices.
  // PRG UART, PWM, management signals and board net names alone are not direct I/O.
  PRU: /(?:^|[_/])PRU\d+_?(?:GP(?:IO|I|O)\d+|(?:PRU_)?R3[01][_.]\d+)(?:$|[_/])/,
  GPIO: /(?:^|_)GPIO\d*_/,
  I2C: /(?:^|_)I2C\d*_/,
  SPI: /(?:^|_)(?:O|Q)?SPI\d*_/,
  UART: /(?:^|_)UART\d*_/,
  PWM: /(?:^|_)(?:EHR|A)?PWM\d*[AB]?(?:_|$)/,
  Audio: /(?:^|_)(?:MCASP|AUDIO|I2S)\d*_/,
  Analog: /(?:^|_)AIN\d+$|^ADC102S051 IN/,
  CAN: /(?:^|_)[MD]?CAN\d*_/,
  JTAG: /(?:^|_)JTAG(?:_|$)/,
}

// A board label is sometimes an alias (e.g. SPI5_MISO for SPI5_D1).
// Only associate a number with an identified processor function. In particular,
// a GPIO net name on an analog or PWM contact is not its peripheral mode.
export function signalFunction(pin) {
  if (!pin.mux) return
  if (pin.muxSignal) return pin.muxSignal
  const names = Object.keys(pin.mux)
  const label = names.find((name) => name.toUpperCase() === pin.label?.toUpperCase())
  if (label) return label
  if (pin.pads?.[pin.signal]) return pin.signal
  if (pin.mux[pin.signal] != null && !families.GPIO.test(pin.signal)) return pin.signal
}

export function modeLabel(pin, name) {
  if (pin.phyFunctions?.includes(name)) return 'USB PHY'
  if (pin.mux?.[name] == null && !pin.pads?.[name]) return ''
  const modes = [pin.mux?.[name], pin.additionalModes?.[name]]
    .filter((mode) => mode != null)
    .sort((a, b) => a - b)
  return [
    pin.pads?.[name],
    !modes.length && (pin.inputOnly?.includes(name) ? 'Input only' : 'Fixed'),
    modes.length > 0 && (modes.length === 1 ? 'Mode ' : 'Modes ') + modes.join(', '),
  ]
    .filter(Boolean)
    .join(' · ')
}

export function modesFor(pin, type) {
  const pattern = families[type]
  if (!pattern) return []
  // Include dedicated functions, GPIO names on each ball and external
  // converters as well as alternate modes. HAT aliases aren't SoC GPIOs.
  const names = new Set([
    ...Object.keys(pin.mux || {}),
    ...Object.keys(pin.pads || {}),
    ...(pin.phyFunctions || []),
    ...Object.keys(pin.additionalModes || {}),
    // Some partner tables group both directions as PRU0_GPIO or give
    // the alternate signal in parentheses, without a numbered mux table.
    ...(type === 'PRU' && pin.label && !pin.mux ? pin.label.split(/[()\s]+/) : []),
    ...(pin.gpio?.split(' / ') || []),
    // Keep board aliases searchable, but never turn them into extra pad modes.
    ...(!pin.mux || type === 'Analog' ? pin.alt || [] : []),
  ])
  return [...names].filter((name) => pattern.test(name.toUpperCase().replace(/ \([A-Z]+\d+\)$/, '')))
}

export function primaryType(pin) {
  if (
    pin.type === 'Other' &&
    pin.label &&
    families.PRU.test(pin.label.toUpperCase()) &&
    modesFor(pin, 'PRU').length
  )
    return 'PRU'
  return pin.type
}

export const supports = (pin, type) =>
  type === 'All' || primaryType(pin) === type || modesFor(pin, type).length > 0

// The primary signal appears first, followed by the other available families
// in the same order as the diagram controls. Each family appears only once.
export function pinTypes(pin) {
  const primary = primaryType(pin)
  return [primary, ...types.filter((type) => type !== primary && supports(pin, type))]
}
