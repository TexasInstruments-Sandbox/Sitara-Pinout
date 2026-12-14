import { Fragment } from 'react'
import { modesFor, primaryType, signalFunction } from './pins'
import { CopyButton } from './ui'
import './mux.css'

function padField(value, index) {
  const parts = value?.split(' / ') ?? []
  return parts.length === 1 ? parts[0] : parts[index]
}

function muxRows(pin) {
  const rows = new Map()
  // A dedicated input can share a contact with a muxed pad without having a mode number.
  for (const name of Object.keys(pin.pads ?? pin.mux)) {
    const fixed = pin.inputOnly?.includes(name) ? -2 : -1
    for (const mode of [pin.mux?.[name] ?? fixed, pin.additionalModes?.[name]]) {
      if (mode == null) continue
      if (!rows.has(mode)) rows.set(mode, new Map())
      // AM335x U16 can select two different signals at mode 3 via SMA2.
      const ball = pin.pads?.[name] ?? pin.ball
      const row = rows.get(mode)
      if (!row.has(ball)) row.set(ball, [])
      row.get(ball).push(name)
    }
  }
  const sorted = [...rows].sort(([a], [b]) => a - b)
  // USB_CTRL1 routes the AM3358 PHY independently of the pad mux number.
  if (pin.phyFunctions) sorted.push(['USB PHY', new Map([[pin.ball, pin.phyFunctions]])])
  return sorted
}

function Signals({ names, matches, filter, type }) {
  if (!names) return <td className="mux-empty">—</td>
  const match = names.some((name) => matches.includes(name))
  return (
    <td className={match ? 'mux-match' : undefined} data-type={match ? type : undefined}>
      {names.map((name) => (
        <div className="mux-signal" key={name}>
          {matches.includes(name) && (
            <span className="sr-only">{filter ? 'Matches ' + filter + ' filter. ' : 'Header signal. '}</span>
          )}
          <code>
            {name.split('_').map((part, i) => (
              <Fragment key={i}>
                {i > 0 && '_'}
                {i > 0 && <wbr />}
                {part}
              </Fragment>
            ))}
          </code>
          <CopyButton value={name} />
        </div>
      ))}
    </td>
  )
}

export function Mux({ pin, filter = 'All' }) {
  const balls = pin.ball?.split(' / ') || [undefined]
  const gpios = pin.gpio?.split(' / ') ?? []
  const signal = filter === 'All' && signalFunction(pin)
  const matches = signal ? [signal] : modesFor(pin, filter)
  return (
    <>
      <p className="mux-context">
        {pin.voltage && <strong>Connector {pin.voltage}</strong>}
        {pin.note && ' ' + pin.note}
      </p>
      {pin.voltageNote && pin.voltageNote !== pin.note && <p>{pin.voltageNote}</p>}
      <table className="mux-table" aria-label="Processor functions by mode and ball">
        <thead>
          <tr>
            <th scope="col">Mode</th>
            {balls.map((ball, i) => (
              <th scope="col" key={ball || 'signal'}>
                <strong>{ball ? 'Ball ' + ball : 'Function'}</strong>
                <code>{gpios.find((gpio) => !pin.pads || pin.pads[gpio] === ball) ?? 'No GPIO'}</code>
                <div className="mux-supply">
                  <code>{padField(pin.supply, i)}</code>
                  {pin.padVoltage && <span>Pad {padField(pin.padVoltage, i)}</span>}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {muxRows(pin).map(([mode, signals]) => (
            <tr key={mode}>
              <th scope="row">{mode === -2 ? 'Input only' : mode === -1 ? 'Fixed' : mode}</th>
              {balls.map((ball) => (
                <Signals
                  key={ball || 'signal'}
                  names={signals.get(ball)}
                  matches={matches}
                  filter={signal ? null : filter}
                  type={signal ? primaryType(pin) : filter}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mux-footnote">
        {signal && <>The highlighted function corresponds to the header label. </>}
        These are SoC options. Board routing, switches and software determine which functions reach the connector.
      </p>
    </>
  )
}
