import { readFileSync, writeFileSync } from 'node:fs'
import { vendorOrder } from '../src/partners.js'

const catalog = JSON.parse(readFileSync(new URL('../src/partners/catalog.json', import.meta.url)))
const path = new URL('../PLACEHOLDERS.md', import.meta.url)
const groups = vendorOrder(catalog).flatMap((vendor) =>
  catalog.filter((m) => m.vendor === vendor && m.variants).sort((a, b) => a.name.localeCompare(b.name, 'en')),
)

function section(title, rows) {
  return [
    '## ' + title,
    '',
    '| Manufacturer | Product | Configuration | What still needs verification |',
    '| --- | --- | --- | --- |',
    ...rows.flatMap((m) =>
      m.variants
        .filter((v) => !v.count)
        .map((v) => {
          const name = v.carrier || (m.variants.length > 1 ? 'Module only' : 'Board or module')
          const note =
            v.reason ||
            (v.carrier
              ? 'Verify the connector numbers and signals for this carrier revision.'
              : 'Verify the contact assignments against a manufacturer pin table or schematic.')
          return (
            '| ' +
            [m.vendor, m.name, '[' + name + '](<' + v.source + '>)', note.replaceAll('|', '\\|')].join(
              ' | ',
            ) +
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
  only.length +
    ' products have only “Coming soon” entries. Another ' +
    partial.length +
    ' have a working pinout alongside a pending module or carrier option. Each link opens a starting reference for verification.',
  '',
  'A pending entry means this project has not verified the individual contacts. Additional documents may be available from the manufacturer.',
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
