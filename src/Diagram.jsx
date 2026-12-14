import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { matchedField, modeLabel, modesFor, primaryType, signalFunction, supports, types } from './pins'
import { screenRows } from './layout'
import { SmallSocket } from './SmallSocket'
import { Connector } from './Connector'
import { SearchField } from './ui'

function PinSearch({ board, header, select }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const menu = useRef(null)
  const matches =
    query.trim() &&
    [header, ...board.headers.filter((h) => h !== header)]
      .flatMap((h) => h.pins.map((p) => ({ h, p, field: matchedField(p, h, query) })))
      .filter((item) => item.field)
  function change(q) {
    setQuery(q)
    setActive(0)
  }
  function resultLabel(pin, field) {
    const name = field === pin.label ? signalFunction(pin) : field
    return [field !== pin.label && field, modeLabel(pin, name)].filter(Boolean).join(' · ')
  }
  function choose({ h, p }) {
    change('')
    select(h, p, true)
  }
  function key(e) {
    if (e.key === 'Escape') change('')
    if (!matches.length) return
    if (e.key === 'Enter') {
      e.preventDefault()
      choose(matches[active])
    }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const index = (active + (e.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length
      setActive(index)
      menu.current.children[index].scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <div
      className="find"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) change('')
      }}
    >
      <SearchField
        label="Find a pin"
        value={query}
        setValue={change}
        onKeyDown={key}
        role="combobox"
        aria-expanded={Boolean(matches)}
        aria-controls="pin-results"
        aria-activedescendant={matches.length ? 'option-' + active : undefined}
      />
      {matches && (
        <div className="results" role="listbox" id="pin-results" ref={menu}>
          {matches.map(({ h, p, field }, i) => (
            <button
              id={'option-' + i}
              type="button"
              role="option"
              key={h.id + '.' + p.n}
              onMouseDown={(e) => e.preventDefault()}
              aria-selected={i === active}
              tabIndex={-1}
              onClick={() => choose(matches[i])}
            >
              <span>
                {h.id}.{p.n}
              </span>
              <strong>{p.label}</strong>
              <small>{resultLabel(p, field)}</small>
            </button>
          ))}
          {!matches.length && <p>No pins found on {board.name}.</p>}
        </div>
      )}
    </div>
  )
}

function Pin({ p, header, current, filter, select, matrix, right }) {
  const names = modesFor(p, filter)
  const filtered = !supports(p, filter)
  const type = filter === 'All' || filtered ? primaryType(p) : filter
  const label = names[0] || p.label
  const more = names.length > 1 ? ' +' + (names.length - 1) : ''
  const description = [
    ...new Set([p.label, p.contact, ...names, p.voltage, p.signal, p.gpio, p.ball, p.supply].filter(Boolean)),
  ].join(' · ')
  return (
    <button
      className={'contact ' + (right ? 'right' : 'left') + (filtered ? ' muted' : '')}
      data-type={type}
      aria-pressed={current}
      data-n={p.n}
      onClick={() => select(header, p)}
      title={description}
      aria-label={header.id + ' pin ' + p.n + ', ' + description}
    >
      <span className="terminal" data-digits={String(p.n).length}>
        {p.n}
      </span>
      {!matrix && <span className="lead" />}
      <span className="pin-caption">
        <span className="net" style={{ '--length': Math.max(9, label.length + more.length) }}>
          {label}
          {more && <small>{more}</small>}
        </span>
        <span className="level">
          {header.index
            ? p.voltage || '—'
            : /^(?:0–)?[1-5](?:[.]\d)? V$/.test(p.voltage) &&
              (p.type !== 'Power' || !p.label.includes(p.voltage)) &&
              p.voltage}
        </span>
      </span>
    </button>
  )
}

// The SK-AM68 fan obscures this bank in the photo. PROC125E2_ASSY, sheet 1,
// gives the positions between SW1 and J3, with Ethernet on the right.
function CanLocator({ board, header, select }) {
  return (
    <div className="can-locator" role="group" aria-label="CAN headers, top view">
      <div>
        <strong>CAN headers</strong>
        <span>Top view</span>
      </div>
      <div className="can-grid">
        {board.canHeaders.map((id) => (
          <button
            key={id}
            aria-pressed={header.id === id}
            aria-label={'Select CAN header ' + id}
            onClick={() => select(board.headers.find((h) => h.id === id))}
          >
            {id}
            <span aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}

export function Diagram({ board, header, pin, chooseHeader, select, filter, setFilter }) {
  const indexed = header.index
  const layout = indexed ? header.pins.map((p) => [p]) : screenRows(header)
  const style = header.view?.style || ''
  const ref = useRef(null)
  const horizontal = header.view?.horizontal
  const direction =
    style === 'bank'
      ? 'horizontal'
      : header.layout === 'matrix'
        ? 'matrix'
        : horizontal
          ? 'across'
          : style === 'tagconnect' || style === 'staggered'
            ? 'odd-even'
            : header.layout
  const housing = ['cti', 'tagconnect', 'soicbite', 'staggered', 'plated'].includes(style)
  const leadsLeft = header.view?.leadsLeft
  const matrix = header.layout === 'matrix'
  const groups = types
    .map((type) => ({ type, count: header.pins.filter((p) => supports(p, type)).length }))
    .filter((g) => g.count)
  const active = groups.find((g) => g.type === filter)
  useEffect(() => {
    const el = ref.current.querySelector('[aria-pressed="true"]')
    const box = ref.current.getBoundingClientRect(),
      bounds = el?.getBoundingClientRect()
    if (bounds && (bounds.top < box.top || bounds.bottom > box.bottom))
      ref.current.scrollTop += (bounds.top + bounds.bottom - box.top - box.bottom) / 2
    if (bounds && (bounds.left < box.left || bounds.right > box.right))
      ref.current.scrollLeft += (bounds.left + bounds.right - box.left - box.right) / 2
  }, [pin, filter])
  function navigate(e) {
    const moves = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }
    const step = moves[e.key]
    if (!step) return
    e.preventDefault()
    const n = e.target.closest('button')?.dataset.n
    const row = layout.findIndex((r) => r.some((p) => String(p.n) === n))
    const col = layout[row]?.findIndex((p) => String(p.n) === n)
    const next = layout[row + step[0]]?.[col + step[1]]
    if (next) {
      select(header, next)
      ref.current.querySelector('[data-n="' + next.n + '"]')?.focus({ preventScroll: true })
    }
  }
  return (
    <section className="pinout" aria-label="Interactive pinout">
      <div className="controls">
        <button
          className="pick-header"
          aria-label={'Change header, ' + header.id + ' ' + header.name}
          onClick={chooseHeader}
        >
          <strong>{header.id}</strong>
          <span>{header.name}</span>
          <ChevronDown />
        </button>
        <PinSearch {...{ board, header, select }} />
      </div>
      <div
        className={'filters' + (groups.length < 6 ? ' few' : '')}
        role="group"
        aria-label="Highlight pin type"
      >
        {[{ type: 'All', count: header.pins.length }, ...groups].map(({ type, count }) => (
          <button
            data-type={type}
            title={
              count +
              (count === 1 ? ' pin' : ' pins') +
              (type === 'All' ? '' : ' including alternate functions')
            }
            aria-pressed={filter === type}
            key={type}
            onClick={() => setFilter(filter === type ? 'All' : type)}
          >
            {type !== 'All' && <i className="dot" />}
            {type}
          </button>
        ))}
      </div>
      {active && (
        <div className="match-summary" role="status">
          <strong>
            {active.count} {filter} {active.count === 1 ? 'pin' : 'pins'}
          </strong>
          {filter === 'PRU' && ' · Direct inputs and outputs, including alternate modes.'}
          {!['Power', 'Ground', 'NC', 'Other', 'JTAG', 'PRU'].includes(filter) &&
            ' · Includes alternate functions. Check board routing.'}
        </div>
      )}
      {board.canHeaders?.includes(header.id) && <CanLocator {...{ board, header, select }} />}
      {indexed && (
        <div className="index-key">
          <span>Contact</span>
          <span>Signal</span>
          <span>Voltage</span>
        </div>
      )}
      <div
        className={'diagram-space ' + (indexed ? 'contact-list' : style)}
        style={{
          '--mobile-height': matrix
            ? '740px'
            : horizontal
              ? '430px'
              : layout.length * (matrix ? 86 : 36) + (style ? 135 : 54) + 'px',
        }}
        ref={ref}
        onKeyDown={navigate}
      >
        <div
          className={indexed ? 'pin-index' : 'diagram ' + direction + (leadsLeft ? ' leads-left' : '')}
          style={{ '--rows': layout.length, '--columns': layout[0].length }}
        >
          {indexed ? null : style === 'bank' ? (
            <div className="bank-keys">
              <span>J28 · 1–15</span>
              <span>J27 · 16–30</span>
            </div>
          ) : style === 'mini-card' ? (
            <div className={'mini-housing' + (header.view.reverse ? ' reversed' : '')} aria-hidden="true">
              <span className="mini-opening" />
              <span className="mini-key" />
              <span className="mini-pin-one" />
            </div>
          ) : ['dc-terminal', 'micro-usb', 'micro-sd', 'jst-zh'].includes(style) ? (
            <SmallSocket style={style} />
          ) : housing ? (
            <span className={'debug-housing' + (header.view.reverse ? ' reversed' : '')} aria-hidden="true" />
          ) : (
            style && <Connector {...{ board, header }} />
          )}
          {layout.map((r, row) => (
            <div
              className={
                'pin-row' +
                (style === 'mini-card' && (header.view.reverse ? row === 18 : row === 8) ? ' after-key' : '')
              }
              key={r[0].n}
              style={{ '--offset-row': row - (layout.length - 1) / 2 }}
            >
              {r.map((p, i) => (
                <Pin
                  key={p.n}
                  {...{ p, header, select, matrix }}
                  right={
                    style === 'staggered' ? row % 2 === 1 : !leadsLeft && (i > 0 || header.layout === 'single')
                  }
                  current={p === pin}
                  filter={filter}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="orientation">
        {indexed && 'Listed by contact ID. '}
        {header.note}
      </p>
    </section>
  )
}
