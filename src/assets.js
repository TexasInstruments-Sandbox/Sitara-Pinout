import photos from './photos.json'
import otherFaces from './faces.json'

export const images = { ...photos, ...otherFaces }

export function boardFaces(id) {
  // PocketBeagle 2 has its populated expansion sockets on the back.
  return id === 'pocketbeagle2' ? { Front: id + '-front', Back: id } : { Front: id, Back: id + '-rear' }
}

export function assetFor(board, header) {
  const { Front, Back } = boardFaces(board.id)
  // J29 on BeagleBadge straddles the board edge. The debug pins are on the back.
  if (header.view?.style === 'soicbite') return Back
  return images[Front].markers?.[header.id] ? Front : Back
}

// Keep the calibrated view, close-up and printable map on the same photo
// revision, even when Pages has cached a previous asset at this path.
export function assetURL(asset, guide = false) {
  const path = guide ? './guides/' + asset + '.svg' : './boards/' + asset + '.webp'
  return (
    path +
    '?v=' +
    images[asset].sha256.slice(0, 12) +
    (guide ? '-' + Object.keys(images[asset].markers).length : '')
  )
}
