import { useEffect, useRef, useState } from 'react'
import { X, Check, Search, BookOpen, ArrowLeft, Printer, Link, Copy } from 'lucide-react'
import { MarkGithubIcon } from '@primer/octicons-react'

export function Modal({ title, close, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? 'wide' : ''}
      onCancel={close}
      onClick={(event) => {
        if (event.target === ref.current) close()
      }}
    >
      <div className="modal-content">
        <div className="modal-title">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function SearchField({ label, value, setValue, ...props }) {
  return (
    <label className="search">
      <Search aria-hidden="true" />
      <input
        type="search"
        placeholder={label}
        aria-label={label}
        value={value}
        spellCheck="false"
        autoComplete="off"
        onChange={(e) => setValue(e.target.value)}
        {...props}
      />
    </label>
  )
}

export function CopyButton({ value, share = false }) {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timeout)
  }, [copied])
  const title = share ? 'Share pin link' : 'Copy ' + value
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setManual(true)
    }
  }
  return (
    <>
      <button
        className={share ? 'primary share' : 'copy'}
        aria-label={title}
        title={copied ? 'Copied' : title}
        onClick={copy}
      >
        {copied ? <Check /> : share ? <Link /> : <Copy />}
        <span role="status" className={share ? '' : 'sr-only'}>
          {copied ? 'Copied' : share ? 'Share' : ''}
        </span>
      </button>
      {manual && (
        <Modal title={title} close={() => setManual(false)}>
          <input
            className="manual"
            aria-label="Copy this value"
            readOnly
            value={value}
            onFocus={(e) => e.target.select()}
            autoFocus
          />
        </Modal>
      )}
    </>
  )
}

export function Masthead({ shareURL }) {
  const [help, setHelp] = useState(false)
  return (
    <header className="masthead">
      <a className="brand" href="#" aria-label="Sitara Pinout explorer home">
        <img src="./chip.svg" alt="" />
        <strong>Sitara</strong>
        <span>Pinout explorer</span>
      </a>
      <nav aria-label="Page actions">
        {shareURL ? (
          <a href="#" aria-label="Boards">
            <ArrowLeft />
            <span>Boards</span>
          </a>
        ) : (
          <button className="help" aria-label="How to use" onClick={() => setHelp(true)}>
            <BookOpen />
            <span>How to use</span>
          </button>
        )}
        <a
          className="github"
          href="https://github.com/TexasInstruments-Sandbox/Sitara-Pinout"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <MarkGithubIcon size={22} />
          <span>GitHub</span>
        </a>
        {shareURL && (
          <>
            <button className="print" onClick={() => window.print()} aria-label="Print">
              <Printer />
              <span>Print</span>
            </button>
            <CopyButton key={shareURL} share value={shareURL} />
          </>
        )}
      </nav>
      {help && (
        <Modal title="How to use" close={() => setHelp(false)}>
          <h3>Choose a board and header</h3>
          <p>
            Search by board name or processor. Open a board, then choose a header by its printed identifier.
            The outline on the board shows where to find it.
          </p>
          <h3>Find a pin</h3>
          <p>
            Pick a color to highlight a signal group on the header. Search across the board by pin number,
            signal, GPIO, processor ball or alternate function. Try J3.3 or I2C2_SDA on SK-AM62B.
          </p>
          <h3>Check the wiring</h3>
          <p>
            The diagram follows connector numbering. It can be rotated relative to the photo. Check the pin 1
            mark and your board revision before wiring. Mux modes describe processor options. Onboard
            circuitry and software can limit which ones work.
          </p>
          <h3>Share or print</h3>
          <p>
            Share copies a link to the selected pin. Print generates a reference for the current header. Board
            documentation includes the sources and a printable header map.
          </p>
          <div className="links">
            <a href="https://armbian.com/vendors/ti" target="_blank" rel="noreferrer">
              Texas Instruments boards on Armbian ↗
            </a>
            <a href="https://armbian.com/vendors/beagleboard" target="_blank" rel="noreferrer">
              BeagleBoard on Armbian ↗
            </a>
          </div>
        </Modal>
      )}
    </header>
  )
}
