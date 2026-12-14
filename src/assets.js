import photos from './photos.json'
import otherFaces from './faces.json'

import partnerPhotos from './partners/photos.json'

export const images = { ...photos, ...otherFaces, ...partnerPhotos }

export function boardFaces(id) {
  if (partnerPhotos[id] && !partnerPhotos[id + '-rear']) return { Front: id }
  // PocketBeagle 2 has its populated expansion sockets on the back.
  return id === 'pocketbeagle2' ? { Front: id + '-front', Back: id } : { Front: id, Back: id + '-rear' }
}

export function assetFor(board, header) {
  const { Front, Back } = boardFaces(board.id)
  // J29 on BeagleBadge straddles the board edge. The debug pins are on the back.
  if (header.view?.style === 'soicbite') return Back
  return !Back || images[Front].markers?.[header.id] ? Front : Back
}

// Keep the calibrated view, close-up and printable map on the same photo
// revision, even when Pages has cached a previous asset at this path.
export function assetURL(asset, guide = false) {
  const path = guide ? './guides/' + asset + '.svg' : './boards/' + (images[asset].file || asset) + '.webp'
  return (
    path +
    '?v=' +
    images[asset].sha256.slice(0, 12) +
    (guide ? '-' + Object.keys(images[asset].markers).length : '')
  )
}

// Refresh cached thumbnails when the cutouts change, including shared carriers.
export const thumbnailURL = (id) => './catalog/' + id + '.webp?v=2'
