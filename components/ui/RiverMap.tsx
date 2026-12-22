import { useId } from 'react'

/* Real positions (OpenStreetMap), drawn by hand. 1 metre = 1.15 units, the restaurant sits at (500, 330).
   Bridge, pier, embankment street and tram stop follow the data; the river banks are a sketch. */
const BRIDGE = 'M-31 106 101 149 138 159 187 171 398 209 493 233'
const RIVER = 'M262 -20C250 40 238 92 226 140 214 188 196 246 184 300 172 356 160 410 160 468L166 600H414C428 566 440 536 452 500 464 462 478 424 484 392 486 378 486 366 485 354L424 354 424 324 476 324C477 300 478 274 480 250 486 218 504 172 522 132 540 92 556 50 566 -20Z'
const FLOW = ['M212 620C206 520 218 420 246 320 276 214 306 110 318 -30', 'M282 620C274 520 284 430 310 330 338 222 372 116 388 -30', 'M348 620C346 530 352 450 372 370 396 262 438 130 462 -30', 'M400 620C404 556 412 500 426 440 M452 290C462 214 492 118 512 -30']
const ROUTE = 'M508 408C510 396 514 388 517 380 521 366 528 352 527 341L502 336'

export function RiverMap({ className = '' }: { className?: string }) {
  const id = useId()
  return (
    <figure className={`map ${className}`}>
      <svg viewBox="96 30 560 500" preserveAspectRatio="xMaxYMid slice" role="img" aria-label="Sketch map: Mlýnec stands on Novotného lávka, a pier in the Vltava just south of Charles Bridge. The Karlovy lázně tram stop is around the corner.">
        <defs>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#142130" /><stop offset="1" stopColor="#0e1822" /></linearGradient>
          <clipPath id={`${id}c`}><path d={RIVER} /></clipPath>
        </defs>
        <rect x="-200" y="-200" width="1100" height="1000" fill="#121312" />
        <g stroke="#efe7d2" strokeOpacity=".09" fill="none">
          <path d="M605 137 578 210M517 384 489 456 430 610M578 210 560 262 540 330 517 384M605 137 635 36 650 -40" strokeWidth="9" />
          <path d="M560 262C600 268 650 262 760 250M578 210C630 200 690 196 760 190M605 137C650 128 700 124 760 122M530 352C590 360 660 356 760 372M500 430C570 440 660 436 760 452M470 500C560 512 660 508 760 524" strokeWidth="4" />
          <path d="M150 160C140 240 124 320 112 420M187 171C176 200 160 240 150 300M112 420C108 470 110 520 116 600" strokeWidth="4" />
        </g>
        <path d={RIVER} fill={`url(#${id}w)`} stroke="#efe7d2" strokeOpacity=".16" />
        <g clipPath={`url(#${id}c)`} className="map-flow">{FLOW.map((d) => <path key={d} d={d} />)}</g>
        <path d="M424 324H530V354H424Z" fill="#191a18" stroke="#efe7d2" strokeOpacity=".22" />
        <g fill="none">
          <path d={BRIDGE} stroke="#0a0b0a" strokeWidth="19" />
          <path d={BRIDGE} stroke="#efe7d2" strokeWidth="11" strokeOpacity=".9" />
          <path d={BRIDGE} stroke="#0a0b0a" strokeWidth="1" strokeDasharray="1 24" strokeOpacity=".7" className="map-piers" />
        </g>
        <path d={ROUTE} fill="none" className="map-route" pathLength={1} />
        <g className="map-text">
          <text x="352" y="180" textAnchor="middle" transform="rotate(11 352 180)">Charles Bridge</text>
          <text x="300" y="500" className="map-river" transform="rotate(-80 300 500)">Vltava</text>
          <text x="528" y="423">Karlovy lázně</text>
          <text x="136" y="236" opacity=".55" className="map-far">Kampa</text>
          <text x="640" y="312" textAnchor="end" opacity=".55">Old Town</text>
        </g>
        <rect x="502" y="402" width="12" height="12" rx="2" fill="#efe7d2" />
        <g transform="translate(500 334)">
          <circle r="22" fill="#d3a074" className="map-pulse" />
          <rect x="-7.5" y="-7.5" width="15" height="15" transform="rotate(45)" fill="#d3a074" stroke="#0a0b0a" strokeWidth="2" />
        </g>
        <text x="408" y="374" textAnchor="end" className="map-name">Mlýnec</text>
        <path d="M414 369 484 343" stroke="#d3a074" strokeOpacity=".7" />
      </svg>
      <figcaption>Sketch map. Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="link">OpenStreetMap</a></figcaption>
    </figure>
  )
}
