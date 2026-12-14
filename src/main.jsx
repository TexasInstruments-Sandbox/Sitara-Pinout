import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import './style.css'
import './apps.css'
import './partners.css'
import './print.css'
import { route, boardLink, loadMap } from './model'
import { Masthead } from './ui'
import { Catalog } from './Catalog'
import { Explorer } from './Explorer'

function App() {
  const [{ board, header, pin, pending, failed }, setRoute] = useState(route)
  const [vendor, setVendor] = useState('')
  const [query, setQuery] = useState('')
  const [available, setAvailable] = useState(false)
  const [choices, setChoices] = useState({})
  useEffect(() => {
    if (!pending) return
    let active = true
    loadMap(pending).then(
      () => active && setRoute(route()),
      () => active && setRoute({ failed: true }),
    )
    return () => {
      active = false
    }
  }, [pending])
  useEffect(() => {
    function read() {
      setRoute(route())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  useEffect(() => {
    document.title = board
      ? [board.name, board.carrier, header.id].filter(Boolean).join(' · ') +
        ' pin ' +
        pin.n +
        ' | Sitara Pinout Explorer'
      : 'Sitara Pinout Explorer'
  }, [board, header, pin])
  useEffect(() => {
    if (board?.product) {
      setChoices((prev) => ({ ...prev, [board.product.id]: board.id }))
    }
  }, [board])
  function select(h, p) {
    // Keep one history entry per board so Back returns directly to the catalog.
    history.replaceState(null, '', boardLink(board, h, p))
    setRoute(route())
  }
  const shareURL = board && new URL(boardLink(board, header, pin), location.href).href
  return (
    <>
      <Masthead shareURL={shareURL} />
      {pending ? (
        <p className="empty" role="status">
          Loading pinout…
        </p>
      ) : failed ? (
        <div className="empty" role="alert">
          <p>Couldn’t load this pinout.</p>
          <button className="text-link" onClick={() => setRoute(route())}>
            Retry
          </button>
          <a href="#">All boards</a>
        </div>
      ) : board ? (
        <Explorer key={board.id} {...{ board, header, pin, select }} />
      ) : (
        <Catalog {...{ vendor, setVendor, query, setQuery, available, setAvailable, choices, setChoices }} />
      )}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
