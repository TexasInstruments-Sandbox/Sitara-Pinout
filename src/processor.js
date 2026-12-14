// Apply a package table only to the board's documented processor connections.
// A carrier contact number, board net or peripheral name isn't a package ball.
export function withProcessor(board, table) {
  function resolve(pin) {
    if (!pin.ball || pin.fixed || pin.mux || ['NC', 'Power', 'Ground'].includes(pin.type)) return pin
    // Multi-ball contacts have explicit per-function routing in the board map.
    const mux = table.balls[pin.ball]
    if (!mux) return pin
    const additionalModes = table.additionalModes?.[pin.ball]
    const gpio = Object.keys(mux).find((name) => /^(?:(?:MCU|WKUP)_)?GPIO\d+_\d+$/i.test(name))
    return { ...pin, mux, additionalModes, gpio }
  }
  const citation = {
    title: 'TI ' + table.soc + ' · ' + table.package + ' package pin attributes',
    url: table.url,
  }
  const sources = board.sources.filter((s) => s.url.split('#')[0] !== table.url.split('#')[0])
  return {
    ...board,
    sources: [...sources, citation],
    headers: board.headers.map((header) => ({ ...header, pins: header.pins.map(resolve) })),
  }
}
