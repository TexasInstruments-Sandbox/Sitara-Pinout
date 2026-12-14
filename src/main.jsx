import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import './style.css'
import './print.css'
import { route, boardLink } from './model'
import { Masthead } from './ui'
import { Catalog } from './Catalog'
import { Explorer } from './Explorer'

function App() {
  const [{ board, header, pin }, setRoute] = useState(route)
  const [vendor, setVendor] = useState('')
  const [query, setQuery] = useState('')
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
      ? board.name + ' · ' + header.id + ' pin ' + pin.n + ' | Sitara Pinout Explorer'
      : 'Sitara Pinout Explorer'
  }, [board, header, pin])
  function select(h, p) {
    // Keep one history entry per board so Back returns directly to the catalog.
    history.replaceState(null, '', boardLink(board, h, p))
    setRoute(route())
  }
  const shareURL = board && new URL(boardLink(board, header, pin), location.href).href
  return (
    <>
      <Masthead shareURL={shareURL} />
      {board ? (
        <Explorer key={board.id} {...{ board, header, pin, select }} />
      ) : (
        <Catalog {...{ vendor, setVendor, query, setQuery }} />
      )}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
