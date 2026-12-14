const files = import.meta.glob('./data/*.json', { eager: true, import: 'default' })
const ids = [
  'sk-am62b',
  'sk-am62-lp',
  'sk-am62-sip',
  'sk-am62p',
  'sk-am64b',
  'sk-am68',
  'sk-am69',
  'sk-tda4vm',
  'tmds62levm',
  'tmds64evm',
  'beaglebone-ai64',
  'beagleplay',
  'beagley-ai',
  'beaglebadge',
  'pocketbeagle2',
]
export const boards = ids.map((id) => files['./data/' + id + '.json'])

export function route() {
  const [id, ref, position] = location.hash.slice(1).split('/')
  const board = boards.find((b) => b.id === id)
  if (!board) return {}
  const header =
    board.headers.find((h) => h.id === ref || h.pins.some((p) => p.contact?.startsWith(ref + '.'))) ||
    board.headers[0]
  const pin =
    header.pins.find((p) => p.contact === ref + '.' + (position || '1')) ||
    header.pins.find((p) => String(p.n) === position) ||
    (header === board.headers[0] && header.pins.length === 40 ? header.pins[2] : header.pins[0])
  return { board, header, pin }
}

export function boardLink(board, header, pin) {
  return '#' + [board.id, header?.id, pin?.n].filter(Boolean).join('/')
}
