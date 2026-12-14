import modules from './partners/catalog.json'
import { listProducts, vendorOrder, withSharedPinout } from './partners'
import { withProcessor } from './processor'
const tables = import.meta.glob('./processors/*.json', { import: 'default' })
const maps = import.meta.glob('./partners/maps/*.json', { import: 'default' })
const files = import.meta.glob('./data/*.json', { eager: true, import: 'default' })
const ids = [
  'sk-am62a',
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
  'beaglebone-ai',
  'beaglebone-ai64',
  'beagleplay',
  'beagley-ai',
  'beaglebadge',
  'pocketbeagle',
  'pocketbeagle2',
]
const base = ids.map((id) => files['./data/' + id + '.json'])

export const products = listProducts(base, modules)
export const vendors = vendorOrder(products)
export const boards = vendors.flatMap((vendor) =>
  products
    .filter((p) => p.vendor === vendor)
    .flatMap((p) =>
      p.headers
        ? [p]
        : p.variants
            .filter((v) => v.count)
            .map((v) => ({
              ...v,
              name: p.name,
              vendor,
              soc: p.soc,
              thumbnail: v.thumbnail || p.thumbnail,
              product: p,
            })),
    ),
)

// Fetch only the selected manufacturer's map. Large packages can have
// hundreds of contacts with many alternate signals each.
const loaded = new Map()
const readMap = (id) => maps['./partners/maps/' + id + '.json']()
export async function loadMap(id) {
  const variant = await readMap(id)
  const map = variant.sharedPinout ? withSharedPinout(variant, await readMap(variant.sharedPinout)) : variant
  const data = map.processor
    ? withProcessor(map, await tables['./processors/' + map.processor + '.json']())
    : map
  loaded.set(id, { ...boards.find((b) => b.id === id), ...data })
}

export function route() {
  const [id, ref, position] = location.hash.slice(1).split('/')
  const board = loaded.get(id) || boards.find((b) => b.id === id)
  if (!board) {
    // Old links to a deferred module or carrier must never fall through to
    // the pinout of a different assembly.
    const product = id && products.find((p) => p.variants.some((v) => v.id === id))
    if (!product) return {}
    const option = product.variants.find((v) => v.id === id)
    return { deferred: { name: product.name, ...option } }
  }
  if (!board.headers) return { pending: id }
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
