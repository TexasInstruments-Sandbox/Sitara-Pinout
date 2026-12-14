import { ArrowRight } from 'lucide-react'
import { boards, boardLink } from './model'
import { filterBoards } from './pins'
import { SearchField } from './ui'

const brands = {
  'Texas Instruments': { logo: 'ti', color: '#cc0000', url: 'https://www.ti.com/' },
  BeagleBoard: { logo: 'beagleboard', color: '#f26322', url: 'https://www.beagleboard.org/' },
}
const vendors = [...new Set([...Object.keys(brands), ...boards.map((b) => b.vendor)])]

function BoardGroup({ name, items }) {
  const brand = brands[name]
  return (
    <section className="board-group" aria-label={name} style={{ '--accent': brand?.color }}>
      <h2>
        {brand ? (
          <a href={brand.url} target="_blank" rel="noreferrer">
            <img src={'./vendors/' + brand.logo + '.svg'} alt={name} />
          </a>
        ) : (
          name
        )}
      </h2>
      <div className="boards">
        {items.map((b) => (
          <a key={b.id} className="board" href={boardLink(b)}>
            <div className="thumbnail dots">
              <img src={'./catalog/' + b.id + '.webp'} alt="" width="480" height="270" />
            </div>
            <div className="caption">
              <div>
                <h3>{b.name}</h3>
                <p>
                  {b.soc}
                  <i>·</i>
                  {b.headers.length} headers
                </p>
              </div>
              <ArrowRight />
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

export function Catalog({ query, setQuery, vendor, setVendor }) {
  const matches = filterBoards(boards, '', query)
  const groups = vendors.map((name) => ({ name, items: matches.filter((b) => b.vendor === name) }))
  const visible = groups.filter((group) => (!vendor || vendor === group.name) && group.items.length)
  return (
    <main className="catalog">
      <div className="catalog-head">
        <div>
          <h1>Select a board</h1>
          <p>Explore pinouts for Sitara and BeagleBoard hardware.</p>
        </div>
        <SearchField label="Search boards or processors" value={query} setValue={setQuery} />
      </div>
      <div className="vendors" role="group" aria-label="Board vendor">
        {[{ name: '', items: matches }, ...groups].map(({ name, items }) => (
          <button
            key={name}
            aria-pressed={vendor === name}
            style={{ '--accent': brands[name]?.color }}
            onClick={() => setVendor(name)}
          >
            {name || 'All boards'} <span>{items.length}</span>
          </button>
        ))}
      </div>
      {visible.map((group) => (
        <BoardGroup key={group.name} {...group} />
      ))}
      {!visible.length && (
        <div className="empty" role="status">
          <h2>No boards found</h2>
          <button
            className="text-link"
            onClick={() => {
              setVendor('')
              setQuery('')
            }}
          >
            Show all boards
          </button>
        </div>
      )}
    </main>
  )
}
