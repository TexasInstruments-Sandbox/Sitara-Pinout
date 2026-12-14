import { useRef, useState } from 'react'
import { Maximize, Minus, Plus, RotateCcw, SlidersHorizontal, LocateFixed } from 'lucide-react'
import { photoStyle, rotateRect } from './layout'
import { images, assetURL, boardFaces, assetFor } from './assets'
import { Modal } from './ui'

const initial = { z: 1, x: 0, y: 0 }
function Stage({ board, header, onHeader, expand, asset, face, showFace, connectorFace, openBoot }) {
  const { width, height, markers = {}, turn: angle = 0, illustration } = images[asset]
  const bothSides = !!boardFaces(board.id).Back
  const located = !!markers[header.id]
  const area = useRef(null)
  const drag = useRef(null)
  const [view, setView] = useState(initial)
  const transpose = Math.abs(angle) === 90
  const [l, t, r, b] = rotateRect(markers[header.id] || [0, 0, 1, 1], angle)
  const canGroup = (id) => board.id === 'sk-am68' && ['J1', 'J2', 'J5', 'J6'].includes(id)
  const group = located && canGroup(header.id)
  function clamp(z, x, y) {
    const bounds = area.current.getBoundingClientRect()
    const maxX = (bounds.width * (z - 1)) / 2,
      maxY = (bounds.height * (z - 1)) / 2
    setView({ z, x: Math.max(-maxX, Math.min(x, maxX)), y: Math.max(-maxY, Math.min(y, maxY)) })
  }
  function zoom(z) {
    const img = area.current.querySelector('.photo')
    clamp(z, (((1 - l - r) * img.clientWidth) / 2) * z, (((1 - t - b) * img.clientHeight) / 2) * z)
  }
  function start(e) {
    if (view.z <= 1 || e.target.closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX - view.x, y: e.clientY - view.y }
  }
  function move(e) {
    if (drag.current) clamp(view.z, e.clientX - drag.current.x, e.clientY - drag.current.y)
  }
  const marked = new Set()
  const spots = Object.entries(markers).map(([id, rect]) => {
    const [x, y, end, base] = rotateRect(rect, angle)
    const selected = header.id === id || (group && canGroup(id))
    if (marked.has(rect.join())) return null
    marked.add(rect.join())
    const skew =
      board.id === 'sk-am68' && id === 'J3' ? -14 : board.id === 'sk-am69' && id === 'J27' ? -15 : 0
    const rotation = images[asset].markerAngles?.[id]
    const style = {
      left: x * 100 + '%',
      top: y * 100 + '%',
      width: (end - x) * 100 + '%',
      height: (base - y) * 100 + '%',
      ...(rotation && { transform: 'rotate(' + rotation + 'deg)' }),
      ...(skew && { transform: 'rotate(' + skew + 'deg) scaleY(.54)' }),
    }
    const name = canGroup(id) ? 'CAN group' : id
    return (
      <button
        key={id}
        className="spot"
        style={style}
        aria-label={'Locate ' + name}
        title={name}
        aria-pressed={selected}
        tabIndex={-1}
        onClick={() => {
          if (!selected) onHeader(board.headers.find((h) => h.id === id))
        }}
      />
    )
  })
  const below = board.product ? t <= 0.18 && b < 0.8 : t <= 0.105 && b < 0.63
  const tagStyle = { left: 50 * (l + r) + '%', top: (below ? b : t) * 100 + '%' }
  return (
    <>
      <div className="board-tools">
        {bothSides && (
          <div className="faces" role="group" aria-label="Board side">
            {['Front', 'Back'].map((side) => (
              <button key={side} aria-pressed={face === side} onClick={() => showFace(side)}>
                {side}
              </button>
            ))}
          </div>
        )}
        {!bothSides && (
          <span className={board.modulePhoto ? 'photo-caption module-info' : 'photo-caption'}>
            {board.modulePhoto ? 'Module shown' : board.carrier || 'Reference photo'}
          </span>
        )}
        {openBoot && (
          <button className="boot-button" onClick={openBoot}>
            <SlidersHorizontal /> Boot modes
          </button>
        )}
        {bothSides && !openBoot && !located && (
          <button className="text-link" onClick={() => showFace(connectorFace)}>
            <LocateFixed /> Show {header.id}
          </button>
        )}
      </div>
      <div className={'stage dots' + (view.z > 1 ? ' zoomed' : '')} ref={area}>
        <div
          className="pan"
          onPointerDown={start}
          onPointerMove={move}
          onLostPointerCapture={() => (drag.current = null)}
          onPointerUp={() => (drag.current = null)}
        >
          <div
            className="photo"
            style={{
              '--ratio': transpose ? height / width : width / height,
              transform: 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.z + ')',
            }}
          >
            <img
              src={assetURL(asset)}
              alt={
                board.name +
                (located ? ' with ' + header.id + ' highlighted' : ' · ' + face) +
                (illustration ? ' · ' + illustration : '')
              }
              style={photoStyle(width / height, angle)}
              draggable={false}
            />
            {spots}
            {located && view.z === 1 && (
              <span className={'tag' + (below ? ' below' : '')} style={tagStyle}>
                {group ? 'CAN' : header.id}
              </span>
            )}
          </div>
        </div>
        {['sk-am68', 'sk-am69'].includes(asset) && <small className="side-label">Angled view</small>}
        {asset === 'beaglebadge-rear' && <small className="side-label">PCB layout</small>}
        {illustration && <small className="side-label">{illustration}</small>}
        <div className="zoom-tools">
          <button aria-label="Zoom out" disabled={view.z === 1} onClick={() => zoom(view.z - 1)}>
            <Minus />
          </button>
          <button aria-label="Zoom in" disabled={view.z === 5} onClick={() => zoom(view.z + 1)}>
            <Plus />
          </button>
          {view.z > 1 && (
            <button aria-label="Reset zoom" onClick={() => setView(initial)}>
              <RotateCcw />
            </button>
          )}
          {expand && (
            <button aria-label="Expand board" onClick={expand}>
              <Maximize />
            </button>
          )}
        </div>
      </div>
      {bothSides && !located && expand && (
        <button className="locate-side text-link" onClick={() => showFace(connectorFace)}>
          <LocateFixed /> Show {header.id} on the {connectorFace.toLowerCase()}
        </button>
      )}
    </>
  )
}

export function BoardView(props) {
  const [large, setLarge] = useState(false)
  const faces = boardFaces(props.board.id)
  const connectorFace = faces.Front === assetFor(props.board, props.header) ? 'Front' : 'Back'
  const [face, showFace] = useState(connectorFace)
  const asset = faces[face]
  const stage = { ...props, asset, face, showFace, connectorFace }
  const key = asset + '/' + props.header.id
  return (
    <>
      <Stage key={key} {...stage} expand={() => setLarge(true)} />
      {large && (
        <Modal wide title={props.board.name + ' · ' + props.header.id} close={() => setLarge(false)}>
          <Stage key={key} {...stage} openBoot={undefined} />
          {face === connectorFace && <p>{props.header.note}</p>}
        </Modal>
      )}
    </>
  )
}
