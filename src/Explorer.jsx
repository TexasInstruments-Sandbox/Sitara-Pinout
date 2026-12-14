import { useState } from 'react'
import { BookOpen, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Check, ListTree } from 'lucide-react'
import { boards, boardLink } from './model'
import { BoardView, assetFor } from './BoardView'
import { Diagram } from './Diagram'
import { Modal, CopyButton } from './ui'
import photos from './photos.json'

function Sources({ board, header }) {
  const asset = assetFor(board, header)
  const links = [
    { title: 'Printable header map (SVG)', url: './guides/' + asset + '.svg' },
    ...board.sources,
    { title: board.name + ' on Armbian', url: 'https://armbian.com/boards/' + board.id },
    { title: asset.endsWith('-rear') ? 'PCB artwork source' : 'Board photograph', url: photos[asset].url },
  ]
  return (
    <>
      <p>{board.description}</p>
      <p>
        <strong>
          {header.id} · {header.name}
        </strong>{' '}
        — {header.note}
      </p>
      <div className="links">
        {links.map((link) => (
          <a key={link.title} href={link.url} target="_blank" rel="noreferrer">
            {link.title} <ArrowUpRight />
          </a>
        ))}
      </div>
    </>
  )
}

function Mux({ pin }) {
  return (
    <>
      <p>
        These modes belong to the processor pad. Board routing, switches and device tree settings can restrict
        which functions reach this connector.
      </p>
      {pin.note && <p>{pin.note}</p>}
      <table>
        <thead>
          <tr>
            <th>Ball</th>
            <th>Mode</th>
            <th>Function</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(pin.mux).map(([name, mode]) => (
            <tr key={name}>
              <td>{pin.pads?.[name] || pin.ball || '—'}</td>
              <td>{mode}</td>
              <td>
                <code>{name}</code> <CopyButton value={name} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function Inspector({ board, header, pin, step, open }) {
  const aliases = pin.alt?.filter((value) => !(value in (pin.mux || {})))
  const details = [
    ['Signal', pin.label],
    ['GPIO', pin.gpio],
    ['SoC ball', pin.ball],
    ['Board net', pin.signal !== pin.label && pin.signal],
    ['Alias', aliases?.join(', ')],
  ]
  return (
    <section className="inspector" aria-label="Pin details">
      <div className="detail-head">
        <h2 aria-live="polite">Pin {pin.n}</h2>
        <span className="badge" data-type={pin.type}>
          <i className="dot" />
          {pin.type}
        </span>
        <div className="arrows">
          <button aria-label="Previous pin" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Next pin" onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <dl>
        {details
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {v}
                {k === 'Signal' && <CopyButton key={v} value={v} />}
              </dd>
            </div>
          ))}
      </dl>
      {pin.note && <p className="pin-note">{pin.note}</p>}
      <div className="detail-actions">
        {pin.mux && (
          <button className="text-link" onClick={() => open('mux')}>
            <ListTree />
            Mux modes ({Object.keys(pin.mux).length})
          </button>
        )}
        <button className="text-link" onClick={() => open('docs')}>
          <BookOpen />
          Board documentation <ArrowUpRight size={16} />
        </button>
      </div>
      <div className="paper">
        <strong>
          {board.name} · {header.id}
        </strong>
        <p>{header.note}</p>
      </div>
    </section>
  )
}

export function Explorer({ board, header, pin, select }) {
  const [modal, open] = useState(() =>
    location.hash.split('/').length === 3 && window.matchMedia('(max-width: 820px)').matches ? 'details' : '',
  )
  const [filter, setFilter] = useState('All')
  const close = () => open('')
  const title = {
    board: 'Select a board',
    header: 'Select a header',
    mux: header.id + ' · Pin ' + pin.n + ' mux modes',
    docs: board.name + ' documentation',
    details: board.name + ' · ' + header.id,
  }
  function pick(h, p, search = false) {
    if (h !== header || search || (p && p.type !== filter)) setFilter('All')
    select(h, p || h.pins[0])
    if (window.matchMedia('(max-width: 820px)').matches && p) open('details')
    else if (h !== header || !p) close()
  }
  function step(delta) {
    const list = header.pins.filter((p) => filter === 'All' || p.type === filter)
    const i = list.indexOf(pin)
    select(header, list[(i < 0 ? (delta > 0 ? 0 : list.length - 1) : i + list.length + delta) % list.length])
  }
  const inspector = <Inspector {...{ board, header, pin, step, open }} />
  return (
    <main className="workspace">
      <section className="board-side" aria-label="Board and pin information">
        <div className="board-head">
          <h1>
            <button onClick={() => open('board')} aria-label={'Change board, ' + board.name}>
              {board.name} <ChevronDown />
            </button>
          </h1>
          <p>
            {board.vendor} <i>·</i> {board.soc}
          </p>
        </div>
        <BoardView {...{ board, header }} onHeader={pick} />
        {inspector}
      </section>
      <Diagram
        {...{ board, header, pin, filter, setFilter }}
        select={pick}
        chooseHeader={() => open('header')}
      />
      {modal && (
        <Modal key={modal} title={title[modal]} close={close}>
          {modal === 'board' && (
            <div className="pick-list">
              {boards.map((b) => (
                <a key={b.id} href={boardLink(b)} onClick={close}>
                  <img src={'./catalog/' + b.id + '.webp'} alt="" />
                  {b.name}
                  <small>{b.soc}</small>
                  {b === board && <Check />}
                </a>
              ))}
            </div>
          )}
          {modal === 'header' && (
            <div className="pick-list">
              {board.headers.map((h) => (
                <button key={h.id} onClick={() => pick(h)}>
                  <strong>{h.id}</strong>
                  {h.name}
                  <small>{h.pins.length} pins</small>
                  {h === header && <Check />}
                </button>
              ))}
            </div>
          )}
          {modal === 'mux' && <Mux pin={pin} />}
          {modal === 'docs' && <Sources {...{ board, header }} />}
          {modal === 'details' && inspector}
        </Modal>
      )}
    </main>
  )
}
