import { ArrowRight } from 'lucide-react'
import { boards, boardLink } from './model'
import { filterBoards } from './pins'
import { SearchField } from './ui'

export function Catalog({ query, setQuery, vendor, setVendor }) {
  const matches = filterBoards(boards, vendor, query)
  const vendors = ['', 'Texas Instruments', 'BeagleBoard']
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
        {vendors.map((v) => (
          <button key={v} aria-pressed={vendor === v} onClick={() => setVendor(v)}>
            {v || 'All boards'} <span>{filterBoards(boards, v, query).length}</span>
          </button>
        ))}
      </div>
      <div className="boards">
        {matches.map((b) => (
          <a key={b.id} className="board" href={boardLink(b)}>
            <div className="thumbnail dots">
              <img src={'./catalog/' + b.id + '.webp'} alt="" width="480" height="270" />
            </div>
            <div className="caption">
              <div>
                <h2>{b.name}</h2>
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
      {!matches.length && (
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
