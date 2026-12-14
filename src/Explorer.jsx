import { useState } from 'react'
import { BookOpen, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Check, ListTree } from 'lucide-react'
import { boards, boardLink } from './model'
import { variantName, visibleVariants } from './partners'
import { BoardView } from './BoardView'
import { assetFor, assetURL, images, boardFaces, thumbnailURL } from './assets'
import { BootModes } from './BootModes'
import { Diagram } from './Diagram'
import { Modal, CopyButton, SearchField } from './ui'
import { supports, modesFor, pinTypes, filterBoards, modeLabel, signalFunction } from './pins'
import { Mux } from './Mux'

function Sources({ board, header }) {
  const asset = assetFor(board, header)
  const links = board.product
    ? board.sources
    : [
        { title: 'Printable header map (SVG)', url: assetURL(asset, true) },
        ...board.sources,
        ...(board.armbian === false
          ? []
          : [{ title: board.name + ' on Armbian', url: 'https://armbian.com/boards/' + board.id }]),
        ...Object.entries(boardFaces(board.id)).map(([face, id]) => ({
          title:
            face +
            (images[id].illustration || id === 'beaglebadge-rear' ? ' · PCB artwork' : ' · Board photograph'),
          url: images[id].url,
        })),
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
          <a key={link.url + link.title} href={link.url} target="_blank" rel="noreferrer">
            {link.title} <ArrowUpRight />
          </a>
        ))}
      </div>
    </>
  )
}

function Inspector({ board, header, pin, step, open, filter, highlight }) {
  const aliases = pin.alt?.filter((value) => !(value in (pin.mux || {})))
  const matches = modesFor(pin, filter)
  const count =
    Object.keys(pin.mux || {}).length +
    Object.keys(pin.additionalModes || {}).length +
    (pin.phyFunctions?.length || 0)
  const signal = signalFunction(pin)
  const signalMode = signal ? modeLabel(pin, signal) : pin.fixed && 'Fixed'
  const details = [
    ['Signal', pin.label],
    ['Contact', pin.contact],
    ['Header voltage', pin.voltage || (board.product && pin.type !== 'NC' && 'Not specified')],
    ['GPIO', pin.gpio !== pin.label && pin.gpio],
    ['SoC ball', pin.ball],
    [
      pin.padVoltage ? 'SoC supply' : 'Supply',
      pin.supply && pin.supply !== pin.label && [pin.supply, pin.padVoltage].filter(Boolean).join(' · '),
    ],
    ['Board net', pin.signal !== pin.label && pin.signal !== pin.supply && pin.signal],
    ['Alias', aliases?.join(', ')],
  ]
  return (
    <section className="inspector" aria-label="Pin details">
      <div className="detail-head">
        <h2 aria-live="polite">Pin {pin.n}</h2>
        {pin.mux && (
          <button className="text-link mux-button" onClick={() => open('mux')}>
            <ListTree />
            Mux modes ({count})
          </button>
        )}
        <div className="arrows">
          <button aria-label="Previous pin" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Next pin" onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="pin-types" role="group" aria-label="Pin capabilities">
        {pinTypes(pin).map((type) => (
          <button
            key={type}
            className="badge"
            data-type={type}
            aria-label={'Highlight ' + type + ' pins'}
            aria-pressed={filter === type}
            title={modesFor(pin, type).join(' · ') || pin.label}
            onClick={() => {
              highlight(filter === type ? 'All' : type)
              open('')
            }}
          >
            <i className="dot" />
            {type}
          </button>
        ))}
      </div>
      {matches.length > 0 && (
        <div className="mode-matches" data-type={filter}>
          {matches.map((name) => (
            <div key={name}>
              <strong>{name}</strong>
              <span>{modeLabel(pin, name)}</span>
            </div>
          ))}
        </div>
      )}
      <dl>
        {details
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {k === 'Signal' && signalMode && (
                  <span
                    className="signal-mode"
                    title={signal ? 'SoC mux setting for ' + signal : 'Dedicated processor connection'}
                  >
                    {signalMode}
                  </span>
                )}
                {v}
                {k === 'Signal' && <CopyButton key={v} value={v} />}
              </dd>
            </div>
          ))}
      </dl>
      {[...new Set([pin.voltageNote, pin.note])].map(
        (note) =>
          note && (
            <p className="pin-note" key={note}>
              {note}
            </p>
          ),
      )}
      <div className="detail-actions">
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

export function Explorer({ board, header, pin, select, showComingSoon }) {
  const [modal, open] = useState(() =>
    location.hash.split('/').length === 3 && window.matchMedia('(max-width: 820px)').matches ? 'details' : '',
  )
  const [boardQuery, setBoardQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [boot, setBoot] = useState(null)
  const close = () => {
    setBoardQuery('')
    open('')
  }
  const title = {
    boot: board.name + ' · Boot modes',
    board: 'Change board',
    header: 'Select a header',
    mux: header.id + ' · Pin ' + pin.n + ' mux modes',
    docs: board.name + ' documentation',
    details: board.name + ' · ' + header.id,
  }
  function pick(h, p, search = false) {
    const target = p || h.pins.find((candidate) => supports(candidate, filter)) || h.pins[0]
    if (search || !supports(target, filter)) setFilter('All')
    select(h, target)
    if (window.matchMedia('(max-width: 820px)').matches && p) open('details')
    else if (h !== header || !p) close()
  }
  function step(delta) {
    const list = header.pins.filter((p) => supports(p, filter))
    const i = list.indexOf(pin)
    if (!list.length) return
    select(header, list[(i < 0 ? (delta > 0 ? 0 : list.length - 1) : i + list.length + delta) % list.length])
  }
  function highlight(type) {
    setFilter(type)
    if (!supports(pin, type))
      select(
        header,
        header.pins.find((p) => supports(p, type)),
      )
  }
  const boardMatches = modal === 'board' ? filterBoards(boards, '', boardQuery) : []
  const product = board.product
  const variants = visibleVariants(product, showComingSoon)
  const inspector = <Inspector {...{ board, header, pin, step, open, filter, highlight }} />
  return (
    <main className="workspace">
      <section
        className={product ? 'board-side partner-side' : 'board-side'}
        aria-label="Board and pin information"
      >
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
        {variants.length > 1 && (
          <label className="variant-picker">
            <span>{board.version ? 'Version' : 'Pinout'}</span>
            <select
              aria-label={board.version ? 'Board version' : 'Module or carrier'}
              value={board.id}
              onChange={(e) => {
                location.hash = board.version ? boardLink({ id: e.target.value }, header, pin) : e.target.value
              }}
            >
              {variants.map((option) => (
                <option key={option.id} value={option.id} disabled={!option.count}>
                  {variantName(product, option)}
                  {option.count ? '' : ' · Coming soon'}
                </option>
              ))}
            </select>
          </label>
        )}
        <BoardView
          key={assetFor(board, header)}
          {...{ board, header }}
          onHeader={pick}
          openBoot={!product || board.boot ? () => open('boot') : undefined}
        />
        {inspector}
      </section>
      <Diagram
        {...{ board, header, pin, filter }}
        setFilter={highlight}
        select={pick}
        chooseHeader={() => open('header')}
      />
      {modal && (
        <Modal key={modal} title={title[modal]} close={close}>
          {modal === 'board' && (
            <div className="board-picker">
              <SearchField label="Search boards or carriers" value={boardQuery} setValue={setBoardQuery} />
              {!boardMatches.length && <p>No matching pinouts.</p>}
              <div className="pick-list">
                {boardMatches.map((b) => (
                  <a key={b.id} href={boardLink(b)} onClick={close}>
                    <img loading="lazy" src={thumbnailURL(b.thumbnail || b.id)} alt="" />
                    <span>
                      {b.name}
                      {b.product?.variants.length > 1 && (
                        <span className="picker-caption">{variantName(b.product, b)}</span>
                      )}
                    </span>
                    <small>{b.soc}</small>
                    {b.id === board.id && <Check />}
                  </a>
                ))}
              </div>
            </div>
          )}
          {modal === 'header' && (
            <div className="pick-list">
              {board.headers.map((h) => (
                <button key={h.id} onClick={() => pick(h)}>
                  <strong>{h.id}</strong>
                  {h.name}
                  <small>
                    {filter === 'All'
                      ? h.pins.length + ' pins'
                      : h.pins.filter((p) => supports(p, filter)).length + ' ' + filter}
                  </small>
                  {h === header && <Check />}
                </button>
              ))}
            </div>
          )}
          {modal === 'boot' && <BootModes board={board} value={boot} change={setBoot} />}
          {modal === 'mux' && <Mux {...{ pin, filter }} />}
          {modal === 'docs' && <Sources {...{ board, header }} />}
          {modal === 'details' && inspector}
        </Modal>
      )}
    </main>
  )
}
