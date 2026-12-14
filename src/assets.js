import photos from './photos.json'
import otherFaces from './faces.json'

export const images = { ...photos, ...otherFaces }

export function boardFaces(id) {
  // PocketBeagle 2 has its populated expansion sockets on the back.
  return id === 'pocketbeagle2' ? { Front: id + '-front', Back: id } : { Front: id, Back: id + '-rear' }
}

export function assetFor(board, header) {
  return photos[board.id].markers[header.id] ? board.id : board.id + '-rear'
}

// Keep the calibrated view, close-up and printable map on the same photo
// revision, even when Pages has cached a previous asset at this path.
export function assetURL(asset, guide = false) {
  const path = guide ? './guides/' + asset + '.svg' : './boards/' + asset + '.webp'
  return path + '?v=' + images[asset].sha256.slice(0, 12)
}
