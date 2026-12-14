import { assetFor, assetURL } from './BoardView'
import { photoStyle } from './layout'
import photos from './photos.json'

// Crop the board asset with the same transform as the locator, keeping
// socket keys, cable entries and silkscreen in their physical orientation.
export function Connector({ board, header }) {
  const { style } = header.view
  // Both boards use PHS-4A and WY-4539. Badge's rear artwork shows pads
  // only, so use the identical assembled connectors on BeaglePlay.
  const equivalent = board.id === 'beaglebadge' && ['grove', 'qwiic'].includes(style)
  const asset = equivalent ? 'beagleplay' : assetFor(board, header)
  const ref = equivalent ? (style === 'grove' ? 'J7' : 'J18') : header.id
  const { markers, width, height } = photos[asset]
  const [l, t, r, b] = markers[ref]
  const angle = equivalent ? (style === 'grove' ? -90 : 180) : photos[asset].turn || 0
  const ratio = (width * (r - l)) / (height * (b - t))
  const aspect = Math.abs(angle) === 90 ? 1 / ratio : ratio
  return (
    <div
      className={'connector' + (asset.endsWith('-rear') ? ' footprint' : '')}
      style={{ '--aspect': aspect }}
    >
      <div style={photoStyle(ratio, angle)}>
        <img
          alt={
            equivalent
              ? header.name + ' · matching BeaglePlay connector'
              : board.name + ' · ' + header.id + ' close-up'
          }
          src={assetURL(asset)}
          draggable={false}
          style={{
            width: 100 / (r - l) + '%',
            height: 100 / (b - t) + '%',
            left: (-l * 100) / (r - l) + '%',
            top: (-t * 100) / (b - t) + '%',
          }}
        />
      </div>
    </div>
  )
}
