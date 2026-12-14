import { Fragment } from 'react'
import { modesFor } from './pins'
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
      rows.get(mode).set(pin.pads?.[name] ?? pin.ball, name)
    }
  }
  return [...rows].sort(([a], [b]) => a - b)
}

function Signal({ name, match }) {
  if (!name) return <td className="mux-empty">—</td>
  return (
    <td className={match ? 'mux-match' : undefined} data-type={match || undefined}>
      <div className="mux-signal">
        {match && <span className="sr-only">Matches {match} filter. </span>}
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
    </td>
  )
}

export function Mux({ pin, filter = 'All' }) {
  const balls = pin.ball?.split(' / ') || [undefined]
  const gpios = pin.gpio?.split(' / ') ?? []
  const matches = modesFor(pin, filter)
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
              {balls.map((ball) => {
                const name = signals.get(ball)
                return <Signal key={ball || 'signal'} name={name} match={matches.includes(name) && filter} />
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mux-footnote">
        Board routing, switches and device tree settings can limit which functions reach this connector.
      </p>
    </>
  )
}
