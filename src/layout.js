import { rows } from './pins.js'

// Layout in the displayed board view. Start with connector numbering,
// then apply the physical direction of its rows and columns.
export function screenRows(header) {
  // Show each face of a SOICbite edge in its own left-to-right view.
  if (header.view?.style === 'soicbite') return [header.pins.slice(0, 8), header.pins.slice(8)]
  const grid = rows(header)
  if (header.view?.reverse) grid.reverse()
  if (header.view?.swap) grid.forEach((row) => row.reverse())
  // Transpose an entire contact grid, including two-row headers.
  return header.view?.horizontal ? grid[0].map((_, i) => grid.map((row) => row[i])) : grid
}

// Marker boxes are normalized to the source image in photos.json.
// Positive angles turn clockwise in CSS screen coordinates.
export function rotateRect([l, t, r, b], angle) {
  if (angle === 90) return [1 - b, l, 1 - t, r]
  if (angle === -90) return [t, 1 - r, b, 1 - l]
  if (angle === 180) return [1 - r, 1 - b, 1 - l, 1 - t]
  return [l, t, r, b]
}

export function photoStyle(ratio, angle) {
  const transpose = Math.abs(angle) === 90
  return {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: (transpose ? ratio : 1) * 100 + '%',
    height: (transpose ? 1 / ratio : 1) * 100 + '%',
    transform: 'translate(-50%,-50%) rotate(' + angle + 'deg)',
  }
}
