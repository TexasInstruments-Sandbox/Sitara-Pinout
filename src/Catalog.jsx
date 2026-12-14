import { ArrowRight, Cpu, ChevronDown } from 'lucide-react'
import { products, vendors, boardLink } from './model'
import { variantName } from './partners'
import { filterBoards, normalize } from './pins'
import { SearchField } from './ui'
import partnerBrands from './partners/brands.json'

const brands = {
  'Texas Instruments': { logo: 'ti.svg', color: '#cc0000', url: 'https://www.ti.com/' },
  BeagleBoard: { logo: 'beagleboard.svg', color: '#f26322', url: 'https://www.beagleboard.org/' },
  ...partnerBrands,
}

function ProductCard({ item, selected, choose, query, available }) {
  const variants = item.variants.filter((v) => !available || v.count)
  const matched =
    normalize(query) && variants.find((v) => normalize(v.carrier || '').includes(normalize(query)))
  const choice = variants.find((v) => v.id === selected) || matched || variants[0]
  const multiple = item.variants.length > 1
  const Tag = choice.count ? 'a' : 'div'
  const thumb = choice.thumbnail || item.thumbnail
  const photo = thumb && './catalog/' + thumb + '.webp'
  return (
    <article className={'product' + (item.headers ? '' : ' partner') + (!choice.count ? ' pending' : '')}>
      <Tag
        className="board"
        href={choice.count ? boardLink(choice) : undefined}
        aria-disabled={choice.count ? undefined : true}
      >
        <div className="thumbnail dots">
          {photo ? (
            <img src={photo} alt="" loading="lazy" width="480" height="270" />
          ) : (
            <Cpu aria-hidden="true" />
          )}
          {!choice.count && <span className="soon">Coming soon</span>}
          {choice.partial && <span className="soon">Partial pinout</span>}
        </div>
        <div className="caption">
          <div>
            <h3>{item.name}</h3>
            <p>
              {item.soc}
              {choice.count > 0 && (
                <>
                  <i>·</i>
                  {choice.count} {choice.count === 1 ? 'header' : 'headers'}
                </>
              )}
            </p>
          </div>
          {!!choice.count && <ArrowRight />}
        </div>
        {!multiple && choice.carrier && <div className="single-carrier">{choice.carrier}</div>}
      </Tag>
      {multiple && (
        <label className="carrier-select">
          <select
            value={choice.id}
            title={variantName(item, choice)}
            aria-label={'Carrier for ' + item.name}
            onChange={(event) => choose(event.target.value)}
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {variantName(item, v)}
                {v.count ? '' : ' · Coming soon'}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </label>
      )}
    </article>
  )
}

function BoardGroup({ name, items, choices, setChoices, ...filters }) {
  const tier = items[0].tier
  const brand = brands[name]
  return (
    <section className="board-group" aria-label={name} style={{ '--accent': brand?.color }}>
      <h2>
        <a href={brand.url} target="_blank" rel="noreferrer">
          <img
            className={partnerBrands[name] ? 'partner-logo' : ''}
            src={'./vendors/' + brand.logo}
            alt={name}
          />
        </a>
        {tier && (
          <img
            className="tier-badge"
            src={'./partner-badges/' + tier.toLowerCase() + '.png'}
            alt={tier + ' partner'}
            title={'TI ' + tier + ' partner'}
            width="640"
            height="213"
          />
        )}
      </h2>
      <div className="boards">
        {items.map((item) => (
          <ProductCard
            key={item.id}
            item={item}
            selected={choices[item.id]}
            {...filters}
            choose={(id) => setChoices((prev) => ({ ...prev, [item.id]: id }))}
          />
        ))}
      </div>
    </section>
  )
}

export function Catalog({ query, setQuery, vendor, setVendor, available, setAvailable, ...selection }) {
  const matches = filterBoards(products, vendor, query)
  const availableMatches = filterBoards(matches, vendor, query, true)
  const list = available ? availableMatches : matches
  const groups = vendors.map((name) => ({ name, items: list.filter((b) => b.vendor === name) }))
  const changeSearch = (q) => {
    setQuery(q)
    selection.setChoices({})
  }
  return (
    <main className="catalog">
      <div className="catalog-head">
        <h1>Explore pinouts for TI and partner evaluation boards.</h1>
        <SearchField
          label="Search boards, processors or carriers"
          placeholder="Board, processor or carrier"
          value={query}
          setValue={changeSearch}
        />
      </div>
      <div className="vendors" role="group" aria-label="Board filters">
        <button aria-pressed={!available} onClick={() => setAvailable(false)}>
          All boards <span>{matches.length}</span>
        </button>
        <button aria-pressed={available} onClick={() => setAvailable(true)}>
          Available <span>{availableMatches.length}</span>
        </button>
        <label className="vendor-select">
          <select value={vendor} aria-label="Manufacturer" onChange={(e) => setVendor(e.target.value)}>
            <option value="">All manufacturers</option>
            {vendors.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </label>
      </div>
      {groups
        .filter((g) => g.items.length)
        .map((group) => (
          <BoardGroup key={group.name} {...group} {...selection} {...{ query, available }} />
        ))}
      {!list.length && (
        <div className="empty" role="status">
          <h2>No boards found</h2>
          <button
            className="text-link"
            onClick={() => {
              setVendor('')
              changeSearch('')
              setAvailable(false)
            }}
          >
            Show all boards
          </button>
        </div>
      )}
    </main>
  )
}
