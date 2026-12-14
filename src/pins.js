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
  'Other',
  'NC',
]

export function rows({ layout, pins }) {
  if (layout === 'single') return pins.map((p) => [p])
  if (layout === 'matrix') {
    // Samtec rows in the source run A1..A30, B1..B30, etc.
    return Array.from({ length: 30 }, (_, i) => pins.filter((p) => Number(p.n.slice(1)) === i + 1))
  }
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
  if (/^\d+$/.test(needle)) return null
  const fields = [
    pin.label,
    pin.signal,
    pin.type,
    pin.gpio,
    pin.ball,
    ...(pin.alt || []),
    ...Object.keys(pin.mux || {}),
    ...Object.values(pin.pads || {}),
  ]
  return fields.find((f) => f && normalize(f).includes(needle))
}

export function filterBoards(boards, vendor, query) {
  const search = normalize(query)
  return boards.filter(
    (b) =>
      (!vendor || b.vendor === vendor) &&
      [b.name, b.id, b.vendor, b.soc, b.vendor === 'Texas Instruments' ? 'TI Sitara' : 'BeagleBoard'].some(
        (field) => normalize(field).includes(search),
      ),
  )
}
