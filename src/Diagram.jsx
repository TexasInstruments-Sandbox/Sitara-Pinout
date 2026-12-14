import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { matchedField, rows, types } from './pins'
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
              {field !== p.label && <small>{field}</small>}
            </button>
          ))}
          {!matches.length && <p>No pins found on {board.name}.</p>}
        </div>
      )}
    </div>
  )
}

function Pin({ p, header, current, filtered, select, matrix, right }) {
  const line = p.label.length
  return (
    <button
      className={'contact ' + (right ? 'right' : 'left') + (filtered ? ' muted' : '')}
      data-type={p.type}
      aria-pressed={current}
      data-n={p.n}
      onClick={() => select(header, p)}
      title={[p.label, p.signal, p.gpio, p.ball].filter(Boolean).join(' · ')}
      aria-label={header.id + ' pin ' + p.n + ', ' + p.label}
    >
      <span className="terminal" data-digits={String(p.n).length}>
        {p.n}
      </span>
      {!matrix && <span className="lead" />}
      <span className="net" style={{ '--length': Math.max(9, line) }}>
        {p.label}
      </span>
    </button>
  )
}

export function Diagram({ board, header, pin, chooseHeader, select, filter, setFilter }) {
  const layout = rows(header)
  const ref = useRef(null)
  const matrix = header.layout === 'matrix'
  const groups = types.filter((type) => header.pins.some((p) => p.type === type))
  useEffect(() => {
    const el = ref.current.querySelector('[aria-pressed="true"]')
    const box = ref.current.getBoundingClientRect(),
      bounds = el?.getBoundingClientRect()
    if (bounds && (bounds.top < box.top || bounds.bottom > box.bottom))
      ref.current.scrollTop += (bounds.top + bounds.bottom - box.top - box.bottom) / 2
  }, [pin])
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
        {['All', ...groups].map((type) => (
          <button
            data-type={type}
            aria-pressed={filter === type}
            key={type}
            onClick={() => setFilter(filter === type ? 'All' : type)}
          >
            {type !== 'All' && <i className="dot" />}
            {type}
          </button>
        ))}
      </div>
      <div
        className="diagram-space"
        style={{ '--mobile-height': layout.length * (matrix ? 86 : 36) + 54 + 'px' }}
        ref={ref}
        onKeyDown={navigate}
      >
        <div className={'diagram ' + header.layout} style={{ '--rows': layout.length }}>
          {layout.map((r) => (
            <div className="pin-row" key={r[0].n}>
              {r.map((p, i) => (
                <Pin
                  key={p.n}
                  {...{ p, header, select, matrix }}
                  right={i > 0 || header.layout === 'single'}
                  current={p === pin}
                  filtered={filter !== 'All' && filter !== p.type}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="orientation">{header.note}</p>
    </section>
  )
}
