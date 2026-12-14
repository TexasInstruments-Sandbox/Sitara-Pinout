import { useRef, useState } from 'react'
import { Maximize, Minus, Plus, RotateCcw } from 'lucide-react'
import { photoStyle, rotateRect } from './layout'
import photos from './photos.json'
import { Modal } from './ui'

export function assetFor(board, header) {
  return photos[board.id].markers[header.id] ? board.id : board.id + '-rear'
}

// Keep the calibrated view, close-up and printable map on the same photo
// revision, even when Pages has cached a previous asset at this path.
export function assetURL(asset, guide = false) {
  const path = guide ? './guides/' + asset + '.svg' : './boards/' + asset + '.webp'
  return path + '?v=' + photos[asset].sha256.slice(0, 12)
}

const initial = { z: 1, x: 0, y: 0 }
function Stage({ board, header, onHeader, expand }) {
  const asset = assetFor(board, header)
  const { width, height, markers } = photos[asset]
  const area = useRef(null)
  const drag = useRef(null)
  const [view, setView] = useState(initial)
  const angle = photos[asset].turn || 0
  const transpose = Math.abs(angle) === 90
  const [l, t, r, b] = rotateRect(markers[header.id], angle)
  const group = board.id === 'sk-am68' && header.id !== 'J3'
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
    const selected = header.id === id || (group && id !== 'J3')
    if (marked.has(rect.join())) return null
    marked.add(rect.join())
    const skew =
      board.id === 'sk-am68' && id === 'J3' ? -14 : board.id === 'sk-am69' && id === 'J27' ? -15 : 0
    const style = {
      left: x * 100 + '%',
      top: y * 100 + '%',
      width: (end - x) * 100 + '%',
      height: (base - y) * 100 + '%',
      ...(skew && { transform: 'rotate(' + skew + 'deg) scaleY(.54)' }),
    }
    const name = board.id === 'sk-am68' && id !== 'J3' ? 'CAN group' : id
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
  const below = t <= 0.075 && b < 0.63
  const tagStyle = { left: 50 * (l + r) + '%', top: (below ? b : t) * 100 + '%' }
  return (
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
            alt={board.name + ' with ' + header.id + ' highlighted'}
            style={photoStyle(width / height, angle)}
            draggable={false}
          />
          {spots}
          {view.z === 1 && (
            <span className={'tag' + (below ? ' below' : '')} style={tagStyle}>
              {group ? 'CAN' : header.id}
            </span>
          )}
        </div>
      </div>
      {['sk-am68', 'sk-am69'].includes(asset) && <small className="side-label">Angled view</small>}
      {asset.endsWith('-rear') && <small className="side-label">Rear · PCB layout</small>}
      {asset === 'pocketbeagle2' && <small className="side-label">Back of board</small>}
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
  )
}

export function BoardView(props) {
  const [large, setLarge] = useState(false)
  return (
    <>
      <Stage key={props.header.id} {...props} expand={() => setLarge(true)} />
      {large && (
        <Modal wide title={props.board.name + ' · ' + props.header.id} close={() => setLarge(false)}>
          <Stage key={props.header.id} {...props} />
          <p>{props.header.note}</p>
        </Modal>
      )}
    </>
  )
}
