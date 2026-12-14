import { decode62 } from './decode62.js'
import { decode64 } from './decode64.js'
import { options62 } from './options62.js'
import { options64 } from './options64.js'

// Each string is read from printed position 1. Display direction and the
// processor's boot bit order are independent of that physical order.
export function flipSwitch(bits, bank, index) {
  return bits.map((s, i) =>
    i === bank ? s.slice(0, index) + (s[index] === '1' ? '0' : '1') + s.slice(index + 1) : s,
  )
}

const is62 = (id) => /^(sk-am62|tmds62)/.test(id)
export function decodeBoot(id, bits, revision) {
  return is62(id) ? decode62(id, bits) : decode64(id, bits, revision)
}

export function matchingPreset(presets, bits) {
  return presets.findIndex((p) => p.bits.every((bank, i) => bits[i] === bank))
}

export function bootPresets(config, revision) {
  const remap = config.revisions?.[revision]
  if (!remap) return config.presets
  return config.presets.map((p) => {
    const name = remap[p.bits[0].slice(0, 3)]
    return name ? { ...p, name, primary: name } : p
  })
}

export function reducedMode(id, bits) {
  return id === 'tmds62levm' && bits[1].slice(2) !== '00'
}

// In full mode the primary device and its configuration occupy bits 3–9.
// TMDS62L splits these across SW4 and SW2. On the AM64 SK the entire word
// runs in descending order. Four-switch kits have a three-bit selector.
function replacePrimary(id, bits, target) {
  if (bits.length === 1) return [target[0].slice(0, 3) + bits[0][3]]
  if (id === 'tmds62levm')
    return [bits[0].slice(0, 3) + target[0].slice(3), bits[1], target[2].slice(0, 2) + bits[2].slice(2)]
  if (id === 'sk-am64b')
    return [bits[0].slice(0, 6) + target[0].slice(6), target[1].slice(0, 5) + bits[1].slice(5)]
  return [bits[0].slice(0, 3) + target[0].slice(3), target[1].slice(0, 2) + bits[1].slice(2)]
}

export function bootFields(id, presets, bits) {
  const fields = is62(id) ? options62(id, bits) : options64(id, bits)
  const reduced = reducedMode(id, bits)
  const primary = []
  const seen = new Set()
  for (const preset of presets) {
    if (reducedMode(id, preset.bits) !== reduced) continue
    const next = reduced ? [bits[0], preset.bits[1], bits[2]] : replacePrimary(id, bits, preset.bits)
    if (seen.has(next.join(''))) continue
    seen.add(next.join(''))
    const label = reduced
      ? preset.name.replace('4-pin · ', '')
      : preset.name.replace(/ · [^·]+ (?:backup|fallback)$/, '')
    primary.push({ label, bits: next, selected: bits.join('') === next.join('') })
  }
  return { primary, ...fields }
}
