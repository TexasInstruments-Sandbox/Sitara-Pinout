export const types = [
  'Power',
  'Ground',
  'GPIO',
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
    ...Object.keys(pin.mux || {}),
    ...Object.values(pin.pads || {}),
  ]
  return (
    fields.find((f) => f && normalize(f) === needle) || fields.find((f) => f && normalize(f).includes(needle))
  )
}

export function filterBoards(boards, vendor, query, available = false) {
  const search = normalize(query)
  return boards.filter(
    (b) =>
      (!vendor || b.vendor === vendor) &&
      (!available || b.variants.some((v) => v.count)) &&
      [
        b.name,
        b.id,
        b.vendor,
        b.soc,
        b.carrier || '',
        ...(b.variants || []).filter((v) => !available || v.count).map((v) => v.carrier || ''),
        b.vendor === 'Texas Instruments' ? 'TI Sitara' : '',
      ].some((field) => normalize(field).includes(search)),
  )
}

// Match peripheral names at component boundaries. For example PRG0_UART0_RXD
// is a UART signal, but MAIN_ERRORn is not an analog input.
const families = {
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

export function modesFor(pin, type) {
  const pattern = families[type]
  if (!pattern) return []
  // Include dedicated functions, GPIO names on each ball and external
  // converters as well as alternate modes. HAT aliases aren't SoC GPIOs.
  const names = new Set([
    ...Object.keys(pin.mux || {}),
    ...Object.keys(pin.pads || {}),
    ...(pin.gpio?.split(' / ') || []),
    ...(pin.alt || []),
  ])
  return [...names].filter((name) => pattern.test(name.toUpperCase()))
}

export const supports = (pin, type) => type === 'All' || pin.type === type || modesFor(pin, type).length > 0

// The primary signal appears first, followed by the other available families
// in the same order as the diagram controls. Each family appears only once.
export function pinTypes(pin) {
  return [pin.type, ...types.filter((type) => type !== pin.type && supports(pin, type))]
}
