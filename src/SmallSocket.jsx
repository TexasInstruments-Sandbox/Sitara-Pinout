import { useId } from 'react'
import './small-socket.css'

// Mating faces from the PICO-AM62 manual, sections 2.4.1, 2.4.6 and 2.4.10.
// Each viewBox uses 100 units per contact pitch. Pin buttons live in Diagram.
function Power({ metal, gold }) {
  return (
    <>
      <path
        d="M7 42H124V3H356V42H473Q478 42 478 48V186Q478 192 472 192H8Q2 192 2 186V48Q2 42 7 42Z"
        fill="#56ab57"
        stroke="#347041"
        strokeWidth="3"
      />
      <path d="M5 46H128V7H352V46H475" fill="none" stroke="#a5df8c" strokeWidth="5" />
      <path d="M4 186H476M128 43V188M352 43V188" stroke="#338444" strokeWidth="5" />
      {[72, 408].map((x) => (
        <g key={x} transform={`translate(${x} 113)`}>
          <circle r="47" fill="#297939" stroke="#8ac36a" strokeWidth="4" />
          <circle r="39" fill={gold} stroke="#604523" strokeWidth="5" strokeDasharray="3 4" />
          <circle r="28" fill="#584423" stroke="#f8d98b" strokeWidth="2" />
          <circle r="23" fill="#191912" stroke="#a17d45" strokeWidth="4" strokeDasharray="3 2" />
        </g>
      ))}
      {[190, 290].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path
            d="M-42 174V58H-12V40H-30L-36 23H36L30 40H12V58H42V174Z"
            fill="#27633a"
            stroke="#a4d286"
            strokeWidth="3"
          />
          <path d="M-39 62H39L25 78V170Q0 158 -25 170V78Z" fill="#173c28" />
          <circle cy="113" r="24" fill="#102417" stroke="#367047" strokeWidth="4" />
          <rect x="-11" y="102" width="22" height="22" rx="2" fill={metal} stroke="#101f12" strokeWidth="2" />
          <path d="M-7 120V106H7" fill="none" stroke="white" strokeWidth="2" />
        </g>
      ))}
    </>
  )
}

function Usb({ metal, gold, cavity }) {
  return (
    <>
      <path
        d="M22 540V424Q22 389 61 389H1239Q1278 389 1278 424V540"
        fill="none"
        stroke={metal}
        strokeWidth="40"
      />
      <rect x="184" y="4" width="932" height="204" rx="39" fill={metal} stroke="#687078" strokeWidth="5" />
      <rect x="46" y="135" width="1208" height="116" rx="31" fill={metal} stroke="#575d65" strokeWidth="5" />
      <rect x="259" y="301" width="782" height="166" rx="38" fill={metal} stroke="#70747b" strokeWidth="6" />
      <rect x="84" y="52" width="1132" height="366" rx="78" fill={metal} stroke="#696d72" strokeWidth="5" />
      <rect x="130" y="96" width="1040" height="276" rx="35" fill={cavity} stroke="#f1f3f4" strokeWidth="6" />
      <path d="M137 337L198 285H1102L1163 337Q1163 365 1137 365H163Q137 365 137 337" fill="#484d54" />
      <rect x="394" y="134" width="512" height="98" rx="12" fill="#31353b" stroke="#0b0e11" strokeWidth="7" />
      <rect x="400" y="141" width="500" height="24" rx="6" fill="#585e66" />
      {[450, 550, 650, 750, 850].map((x) => (
        <rect
          key={x}
          x={x - 29}
          y="199"
          width="58"
          height="37"
          rx="5"
          fill={gold}
          stroke="#131416"
          strokeWidth="6"
        />
      ))}
    </>
  )
}

function MicroSd({ metal, gold, cavity }) {
  return (
    <>
      <path
        d="M2 157H55V25Q55 4 79 4H1371Q1395 4 1395 25V157H1448V172H2Z"
        fill={metal}
        stroke="#656a73"
        strokeWidth="4"
      />
      <path d="M76 22H1375V163H76Z" fill="#32373c" />
      <path d="M111 14H1168V129H111Z" fill={cavity} stroke="#111519" strokeWidth="5" />
      <path d="M113 126L143 101H1140L1167 126Z" fill="#60656b" />
      <path d="M1168 22H1364Q1380 22 1380 39V161H1168Z" fill={metal} />
      <path d="M1022 14H1143V104H1022Z" fill="#666d74" stroke="#151619" strokeWidth="4" />
      <path d="M1050 22H1124V73H1050Z" fill={metal} />
      <path d="M125 51H182V90H125Z" fill={metal} stroke="#161a20" strokeWidth="5" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={211 + i * 100}
          y="55"
          width="38"
          height="48"
          rx="5"
          fill={gold}
          stroke="#15181c"
          strokeWidth="6"
        />
      ))}
    </>
  )
}

// B3B-ZR top entry, as viewed from the front of BeagleBone AI. The pin row
// is 1.3 mm from the upper edge of the 6 × 3.5 mm shroud.
function JstZh({ metal }) {
  return (
    <>
      <rect x="2" y="2" width="396" height="229" rx="9" fill="#fff9ea" stroke="#aba38e" strokeWidth="3" />
      <path d="M22 26H378V207H22Z" fill="#c1b597" stroke="#94876e" strokeWidth="3" />
      <path d="M22 26L42 48H358L378 26Z" fill="#8c7d62" />
      <path d="M42 48H358V187H42Z" fill="#ded4bf" />
      <path d="M22 207L42 187H358L378 207Z" fill="#f1e8d4" />
      <path d="M3 65H38V109H3M397 65H362V109H397" fill="#ece3ce" stroke="#b3a789" strokeWidth="3" />
      <path d="M99 205H301V226H99Z" fill="#e2d8c1" stroke="#b3a789" strokeWidth="2" />
      <path d="M88 8H112L100 21Z" fill="#857963" />
      {[100, 200, 300].map((x) => (
        <g key={x} transform={`translate(${x} 87)`}>
          <path d="M-25 -23H25V20L14 34H-15L-25 20Z" fill="#887b66" />
          <rect x="-17" y="-17" width="34" height="34" rx="3" fill={metal} stroke="#585549" strokeWidth="3" />
          <path d="M-13 10V-13H13" fill="none" stroke="white" strokeWidth="3" />
        </g>
      ))}
    </>
  )
}

const faces = {
  'jst-zh': [JstZh, 400, 233],
  'dc-terminal': [Power, 480, 195],
  'micro-usb': [Usb, 1300, 540],
  'micro-sd': [MicroSd, 1450, 175],
}

export function SmallSocket({ style }) {
  const id = useId()
  const [Face, width, height] = faces[style]
  return (
    <svg className="small-socket" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={id + 'metal'} x2="0" y2="1">
          <stop stopColor="#fafbff" />
          <stop offset=".25" stopColor="#a7adb6" />
          <stop offset=".53" stopColor="#e4e8eb" />
          <stop offset=".84" stopColor="#838994" />
          <stop offset="1" stopColor="#b3bcc5" />
        </linearGradient>
        <linearGradient id={id + 'gold'}>
          <stop stopColor="#9b712e" />
          <stop offset=".4" stopColor="#ffe8a3" />
          <stop offset="1" stopColor="#c38a33" />
        </linearGradient>
        <linearGradient id={id + 'cavity'} x2="0" y2="1">
          <stop stopColor="#090b0e" />
          <stop offset="1" stopColor="#2c3035" />
        </linearGradient>
      </defs>
      <Face metal={`url(#${id}metal)`} gold={`url(#${id}gold)`} cavity={`url(#${id}cavity)`} />
    </svg>
  )
}
