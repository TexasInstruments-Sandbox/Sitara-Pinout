import { ArrowRight, Cpu, ChevronDown, Eye, EyeOff } from 'lucide-react'
import { products, vendors, boardLink } from './model'
import { variantName, visibleVariants } from './partners'
import { filterBoards, normalize } from './pins'
import { SearchField } from './ui'
import { thumbnailURL } from './assets'
import partnerBrands from './partners/brands.json'

const brands = {
  'Texas Instruments': { logo: 'ti.svg', color: '#cc0000', url: 'https://www.ti.com/' },
  BeagleBoard: { logo: 'beagleboard.svg', color: '#f26322', url: 'https://www.beagleboard.org/' },
  ...partnerBrands,
}

function ProductCard({ item, selected, choose, query, showComingSoon }) {
  const variants = visibleVariants(item, showComingSoon)
  const matched =
    normalize(query) &&
    variants.find((v) =>
      normalize(v.version ? item.name + ' ' + v.version : v.carrier || '').includes(normalize(query)),
    )
  const choice =
    variants.find((v) => v.id === selected) || matched || variants.find((v) => v.count) || variants[0]
  const multiple = variants.length > 1
  const Tag = choice.count ? 'a' : 'div'
  const thumb = choice.thumbnail || item.thumbnail
  const photo = thumb && thumbnailURL(thumb)
  return (
    <article className={'product' + (item.headers ? '' : ' partner') + (!choice.count ? ' pending' : '')}>
      <Tag
        className="board"
        href={choice.count ? boardLink(choice) : undefined}
        aria-disabled={choice.count ? undefined : true}
        title={choice.count ? undefined : choice.reason}
      >
        <div className="thumbnail dots">
          {photo ? (
            <img src={photo} alt="" loading="lazy" width="480" height="270" />
          ) : (
            <Cpu aria-hidden="true" />
          )}
          {!choice.count && <span className="soon">Coming soon</span>}
          {!!choice.count && choice.partial && <span className="soon">Partial pinout</span>}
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
            aria-label={(choice.version ? 'Version of ' : 'Carrier for ') + item.name}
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

export function Catalog({
  query,
  setQuery,
  vendor,
  setVendor,
  showComingSoon,
  setShowComingSoon,
  ...selection
}) {
  const matches = filterBoards(products, '', query, showComingSoon)
  const groups = vendors.map((name) => ({ name, items: matches.filter((b) => b.vendor === name) }))
  const shown = groups.filter((g) => (!vendor || g.name === vendor) && g.items.length)
  const pendingMatches =
    !shown.length && !showComingSoon && filterBoards(products, vendor, query, true).length > 0
  const changeSearch = (q) => {
    setQuery(q)
    selection.setChoices({})
  }
  const Icon = showComingSoon ? EyeOff : Eye
  return (
    <main className="catalog">
      <div className="catalog-head">
        <h1>Explore pinouts for TI and partner evaluation boards.</h1>
        <div className="vendors" role="group" aria-label="Board filters">
          <SearchField
            label="Search boards, processors or carriers"
            placeholder="Board, processor or carrier"
            value={query}
            setValue={changeSearch}
          />
          <label className="vendor-select">
            <select value={vendor} aria-label="Manufacturer" onChange={(e) => setVendor(e.target.value)}>
              <option value="">All manufacturers ({matches.length})</option>
              {groups
                .filter((g) => g.items.length || g.name === vendor)
                .map(({ name, items }) => (
                  <option key={name} value={name}>
                    {name} ({items.length})
                  </option>
                ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </label>
          <button
            type="button"
            className="soon-toggle"
            onClick={() => setShowComingSoon((visible) => !visible)}
          >
            <Icon aria-hidden="true" />
            {showComingSoon ? 'Hide coming soon' : 'Show coming soon'}
          </button>
        </div>
      </div>
      {shown.map((group) => (
        <BoardGroup key={group.name} {...group} {...selection} {...{ query, showComingSoon }} />
      ))}
      {!shown.length && (
        <div className="empty" role="status">
          <h2>{pendingMatches ? 'Matching pinouts are coming soon' : 'No boards found'}</h2>
          {pendingMatches && <p>Use “Show coming soon” to see the matching boards and carriers.</p>}
          <button
            className="text-link"
            onClick={() => {
              setVendor('')
              changeSearch('')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  )
}
