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
      </a>
      <div className="app-switch" role="navigation" aria-label="Sitara tools">
        <a href="#" aria-current="page" aria-label="Pinout Explorer">
          Pinout<span className="full"> Explorer</span>
        </a>
        <a href="https://sitarasom.com/" aria-label="SOM Explorer">
          SOM<span className="full"> Explorer</span>
        </a>
      </div>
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
          title="Sitara Pinout source on GitHub"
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
            Search by board, processor or carrier. The catalog opens with published pinouts. Select{' '}
            <strong>Show coming soon</strong> to include pending boards and carrier options. Choose a module
            or a carrier from the card menu when available. Coming soon marks combinations that need
            clearer images, connector diagrams or more pin data. Open a board and select a header to
            see its location in red. The diagram matches the top-down view. For angled photos, use the pin 1
            note below the diagram. Zoom in to see the markings.
          </p>
          <p>
            On boards with both photographs, Front and Back switch the view. The diagram follows the side with
            the connector. Use the locator link to return to that side.
          </p>
          <p>
            Use Board documentation to check the reference drawings. An empty voltage means the level
            needs verification for the exact module and carrier.
          </p>
          <h3>Check boot modes</h3>
          <p>
            Open Boot modes to choose a primary device, backup and clock, or flip the switches. A full preset
            sets every switch. The clock selector shows the setting the processor expects. It does not change
            the fitted oscillator. Check the board revision and disconnect power before changing hardware.
          </p>
          <p>
            On boards with a boot button, compare normal startup with holding the button at power-on. Fixed
            settings are read-only.
          </p>
          <h3>Find a pin</h3>
          <p>
            Select a colored badge under the pin number or choose a function like UART to highlight all
            matching contacts on this header. A plus sign shows how many other matches the pin has. Select a
            pin to see its modes. Search across the board by pin number, signal, GPIO, processor ball or
            supply bank. Try J3.3 or UART4_TXD on SK-AM62B. Select PRU for direct programmable real-time unit
            inputs and outputs, including GPI, GPO and R30/R31 functions.
          </p>
          <h3>Find a debug connector</h3>
          <p>
            Search for JTAG or open the header menu. Match the key or alignment holes to the diagram. Check
            the target and its reference voltage. Some boards have separate debug ports for the processor, a
            wireless controller or a CPLD.
          </p>
          <h3>Check the wiring</h3>
          <p>
            Check pin 1 and your board revision. Header voltage is the nominal level at the connector. SoC
            supply shows the processor bank, which may run at a different voltage. Check the schematic before
            wiring.
          </p>
          <p>
            The mode beside a signal is the processor setting for that function. Open Mux modes to see
            the alternatives on each ball. Fixed connections have no selectable mode. This tool cannot
            read the active configuration. Board routing and software can limit which modes work.
            When two balls share a contact, compare their columns and enable only one output.
          </p>
          <h3>Share or print</h3>
          <p>
            Share copies a link to the selected pin. Print generates a reference for the current header. Board
            documentation includes sources and a printable map when available.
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
