import { ArrowUpRight, RotateCcw, TriangleAlert, LockKeyhole } from 'lucide-react'
import { decodeBoot, flipSwitch, matchingPreset, bootFields, bootPresets, reducedMode } from './boot'
import { photoStyle, rotateRect } from './layout'
import { images, assetURL } from './assets'

const modes = import.meta.glob('./boot/*.json', { eager: true, import: 'default' })

function Locator({ locator, label }) {
  const { asset, rect } = locator
  const { width, height, turn = 0 } = images[asset]
  const [l, t, r, b] = rotateRect(rect, turn)
  const ratio = Math.abs(turn) === 90 ? height / width : width / height
  return (
    <div className="boot-photo dots">
      <div style={{ '--ratio': ratio }}>
        <img
          src={assetURL(asset)}
          style={photoStyle(width / height, turn)}
          alt={label + ' location on the front of the board'}
        />
        <span
          style={{
            left: l * 100 + '%',
            top: t * 100 + '%',
            width: (r - l) * 100 + '%',
            height: (b - t) * 100 + '%',
          }}
        />
      </div>
    </div>
  )
}

function Bank({ bank, bits, toggle }) {
  const indexes = Array.from({ length: bank.count }, (_, i) => i)
  if (bank.reverse) indexes.reverse()
  return (
    <div role="group" className="switch-bank" aria-label={bank.id} data-bank={bank.id}>
      <strong>{bank.id}</strong>
      <div className={'dip ' + bank.axis} data-on={bank.on}>
        <span aria-hidden="true" className="legend-on">
          ON
        </span>
        {indexes.map((i) => {
          const on = bits[i] === '1'
          const label = bank.id + ' switch ' + (i + 1)
          return (
            <button
              key={i}
              type="button"
              role="switch"
              aria-label={label}
              aria-checked={on}
              title={label + (on ? ' · ON' : ' · OFF')}
              disabled={!toggle}
              onClick={() => toggle?.(i)}
            >
              <span className="lever" />
              <span className="switch-index">{i + 1}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Choice({ label, options, readout, change }) {
  const selected = options?.findIndex((o) => o.selected)
  if (!options || options.length < 2)
    return (
      <div className="read-only">
        <span>{label}</span>
        <strong>{options?.[0]?.label || readout || 'Not specified'}</strong>
      </div>
    )
  return (
    <label className="boot-field">
      <span>{label}</span>
      <select aria-label={label} value={selected} onChange={(e) => change(options[e.target.value].bits)}>
        {selected === -1 && (
          <option disabled value="-1">
            {readout} · Custom
          </option>
        )}
        {options.map(({ label: name }, i) => (
          <option key={i} value={i}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

function Selector({ title, labels, selected, choose }) {
  return (
    <div className="boot-key">
      <strong>{title}</strong>
      <div role="group" aria-label={title}>
        {labels.map((name, i) => (
          <button key={name} aria-pressed={selected === i} onClick={() => choose(i)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

function BootSwitches({ id, config, value, change }) {
  const { banks, locator, displayOrder } = config
  const revisions = Object.keys(config.revisions || {})
  const revision = value?.revision ?? revisions[0]
  const presets = bootPresets(config, revision)
  const bits = value?.bits ?? presets[0].bits
  const index = matchingPreset(presets, bits)
  const result = decodeBoot(id, bits, revision)
  const reduced = reducedMode(id, bits)
  const order = displayOrder?.map((key) => banks.findIndex((b) => b.id === key)) ?? banks.map((_, i) => i)
  const { primary, backup, clock } = bootFields(id, presets, bits)
  const update = (bits) => change({ bits, revision })
  const clockName = clock?.find((o) => o.selected)?.label
  const usbRole = ['Host (DFP)', 'Device (UFP)'].map((label, i) => ({
    label,
    bits: [bits[0].slice(0, 3) + i],
    selected: bits[0][3] === String(i),
  }))
  return (
    <>
      <div className="boot-top">
        <p>Choose boot settings or flip the switches.</p>
        <button
          type="button"
          className="text-link"
          aria-label="Reset switches"
          title={'Reset to ' + presets[0].name}
          onClick={() => update(presets[0].bits)}
        >
          <RotateCcw /> Reset
        </button>
      </div>
      {revisions.length > 0 && (
        <Selector
          title="PCB revision"
          labels={revisions}
          selected={revisions.indexOf(revision)}
          choose={(i) => change({ bits, revision: revisions[i] })}
        />
      )}
      {id === 'tmds62levm' && (
        <Selector
          title="Boot straps"
          labels={['16-pin', '4-pin']}
          selected={Number(reduced)}
          choose={(i) => {
            if (Boolean(i) !== reduced)
              update(
                i
                  ? presets.find((p) => reducedMode(id, p.bits) && p.primary === 'microSD').bits
                  : presets[0].bits,
              )
          }}
        />
      )}
      <div
        className={
          'switch-layout' +
          (banks.length === 1 ? ' single-bank' : banks[0].axis === 'horizontal' ? ' paired-banks' : '')
        }
      >
        <div className="switch-panel dots">
          {order.map((i) => (
            <Bank
              key={banks[i].id}
              bank={banks[i]}
              bits={bits[i]}
              toggle={(n) => update(flipSwitch(bits, i, n))}
            />
          ))}
        </div>
        <div className="boot-readout">
          <Choice label="Primary boot" options={primary} readout={result.primary} change={update} />
          <Choice label="Backup boot" options={backup} readout={result.backup} change={update} />
          <Choice label="Clock" options={clock} change={update} />
          {id === 'sk-tda4vm' && <Choice label="USB-C role" options={usbRole} change={update} />}
          <div role="status" className="sr-only">
            Primary {result.primary}. Backup {result.backup}. Clock {clockName}.
          </div>
          {result.warning && (
            <p role="alert" className="boot-warning">
              <TriangleAlert />
              {result.warning}
            </p>
          )}
          <div className="bank-strings">
            <span>From switch 1 · 1 = ON</span>
            {order.map((i) => (
              <div key={banks[i].id}>
                <strong>{banks[i].id}</strong>
                <code>{bits[i]}</code>
              </div>
            ))}
          </div>
          {locator && <Locator locator={locator} label={order.map((i) => banks[i].id).join(' and ')} />}
        </div>
      </div>
      {banks.length > 1 && (
        <div className="boot-picker">
          <label htmlFor="boot-preset">Full preset</label>
          <select
            id="boot-preset"
            aria-label="Full preset"
            value={index}
            onChange={(e) => update(presets[e.target.value].bits)}
          >
            {index === -1 && (
              <option disabled value="-1">
                Custom switches
              </option>
            )}
            {presets.map(({ name }, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  )
}

function BootButton({ config, value, change }) {
  const { button, presets, locator, clock } = config
  const selected = value ?? 0
  const result = presets[selected]
  return (
    <>
      {config.presetBank ? (
        <>
          <label className="boot-field">
            <span>Boot preset</span>
            <select value={selected} onChange={(e) => change(Number(e.target.value))}>
              {presets.map((preset, i) => (
                <option key={preset.name} value={i}>
                  {preset.name} · {preset.pattern}
                </option>
              ))}
            </select>
          </label>
          <div className="switch-panel dots">
            <Bank bank={config.presetBank} bits={result.pattern} />
          </div>
        </>
      ) : button ? (
        <Selector title={button} labels={presets.map((p) => p.name)} selected={selected} choose={change} />
      ) : (
        <div className="fixed-boot">
          <LockKeyhole /> Fixed boot order
        </div>
      )}
      <div className="button-layout">
        {locator && <Locator locator={locator} label={button} />}
        <div className="boot-order" aria-live="polite" aria-atomic="true">
          <Choice label="Primary boot" readout={result.primary} />
          <Choice label="Backup boot" readout={result.backup} />
          <Choice label="Clock" readout={clock} />
        </div>
      </div>
    </>
  )
}

export function BootModes({ board, value, change }) {
  const config = board.boot || modes['./boot/' + board.id + '.json']
  return (
    <section className="boot-config" aria-label="Boot configuration">
      {config.banks.length ? (
        <BootSwitches id={board.id} {...{ config, value, change }} />
      ) : (
        <BootButton {...{ config, value, change }} />
      )}
      <p className="boot-note">{config.note}</p>
      <details>
        <summary>Boot references</summary>
        <div className="links">
          {config.sources.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
              {source.name} <ArrowUpRight />
            </a>
          ))}
        </div>
      </details>
    </section>
  )
}
