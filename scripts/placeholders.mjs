import { readFileSync, writeFileSync } from 'node:fs'
import { vendorOrder } from '../src/partners.js'
import { withProcessor } from '../src/processor.js'

const catalog = JSON.parse(readFileSync(new URL('../src/partners/catalog.json', import.meta.url)))
const path = new URL('../PLACEHOLDERS.md', import.meta.url)
const needs = {
  photo: 'Board photo',
  thumbnail: 'Thumbnail',
  diagram: 'Connector diagram',
  coverage: 'Pinout coverage',
}
const groups = vendorOrder(catalog).flatMap((vendor) =>
  catalog.filter((m) => m.vendor === vendor && m.variants).sort((a, b) => a.name.localeCompare(b.name, 'en')),
)

function muxCoverage(variant) {
  if (!variant.draftCount) return '—'
  const load = (path) => JSON.parse(readFileSync(new URL('../src/' + path + '.json', import.meta.url)))
  const map = load('partners/maps/' + variant.id)
  const board = map.processor ? withProcessor(map, load('processors/' + map.processor)) : map
  const signals = board.headers
    .flatMap((h) => h.pins)
    .filter((p) => !['Power', 'Ground', 'NC'].includes(p.type))
  return signals.filter((p) => p.mux).length + '/' + signals.length
}

function section(title, rows) {
  if (!rows.length) return []
  return [
    '## ' + title,
    '',
    '| Manufacturer | Product | Configuration | Mux | Needed | What to check |',
    '| --- | --- | --- | ---: | --- | --- |',
    ...rows.flatMap((m) =>
      m.variants
        .filter((v) => !v.count)
        .map((v) => {
          const name = v.carrier || (m.variants.length > 1 ? 'Module only' : 'Board or module')
          const need = needs[v.needs] || 'Pin data'
          const note =
            v.reason ||
            (v.carrier
              ? 'Verify the connector numbers and signals for this carrier revision.'
              : 'Verify the contact assignments against a manufacturer pin table or schematic.')
          return (
            '| ' +
            [
              m.vendor,
              m.name,
              '[' + name + '](<' + v.source + '>)',
              muxCoverage(v),
              need,
              note.replaceAll('|', '\\|'),
            ].join(' | ') +
            ' |'
          )
        }),
    ),
    '',
  ]
}

const pending = groups.filter((m) => m.variants.some((v) => !v.count))
const only = pending.filter((m) => !m.variants.some((v) => v.count))
const partial = pending.filter((m) => m.variants.some((v) => v.count))
const result = [
  '# Pinout coverage backlog',
  '',
  'Generated from [the product catalog](src/partners/catalog.json) with `npm run placeholders`. Update the catalog first. The tests check that this list stays in sync.',
  '',
  only.length + ' products have only “Coming soon” entries.' +
    (partial.length ? ' Another ' + partial.length + ' have both published and pending configurations.' : '') +
    ' Each link opens a starting reference for verification.',
  '',
  'Review the thumbnail at card size and the full board photo independently. Each mapped connector needs a visible locator and a physical diagram with the correct contact order and orientation. Contact lists, console-only maps and sparse pinouts stay in draft. The table lists the main blocker for each option. Recheck all criteria before publishing.',
  '',
  'Mux counts signal contacts with a numbered processor function over all signal contacts in the draft. Each contact counts once, including shared balls. Fixed functions, external circuits and unresolved signals can all lack a number. Power, ground and disconnected contacts are excluded. A dash means there is no draft map.',
  '',
  ...section('Products with no published maps', only),
  ...section('Pending options on supported products', partial),
].join('\n')

if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== result)
    throw new Error('Run npm run placeholders after changing coverage.')
} else {
  writeFileSync(path, result)
}
