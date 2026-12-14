import { useEffect, useRef } from 'react'

// La cara de Kamala dibujada como constelación (coordenadas sobre su logo de 200x200).
const puntos = {
  orejaIzqBase: [70, 56], orejaIzqArriba: [36, 44], orejaIzqPunta: [20, 74], orejaIzqBaja: [36, 102],
  arribaIzq: [84, 48], arriba: [100, 46], arribaDer: [116, 48],
  orejaDerBase: [130, 56], orejaDerArriba: [164, 44], orejaDerPunta: [180, 74], orejaDerBaja: [164, 102],
  mejillaIzq: [48, 122], mandibulaIzq: [72, 156], menton: [100, 170], mandibulaDer: [128, 156], mejillaDer: [152, 122],
  ojoIzq: [78, 98], ojoDer: [122, 98], nariz: [100, 124], boca: [100, 140], comisuraIzq: [88, 148], comisuraDer: [112, 148],
  placa: [100, 196],
}

const lineas = [
  ['orejaIzqBase', 'orejaIzqArriba'], ['orejaIzqArriba', 'orejaIzqPunta'], ['orejaIzqPunta', 'orejaIzqBaja'], ['orejaIzqBaja', 'orejaIzqBase'],
  ['orejaIzqBase', 'arribaIzq'], ['arribaIzq', 'arriba'], ['arriba', 'arribaDer'], ['arribaDer', 'orejaDerBase'],
  ['orejaDerBase', 'orejaDerArriba'], ['orejaDerArriba', 'orejaDerPunta'], ['orejaDerPunta', 'orejaDerBaja'], ['orejaDerBaja', 'orejaDerBase'],
  ['orejaIzqBaja', 'mejillaIzq'], ['mejillaIzq', 'mandibulaIzq'], ['mandibulaIzq', 'menton'],
  ['menton', 'mandibulaDer'], ['mandibulaDer', 'mejillaDer'], ['mejillaDer', 'orejaDerBaja'],
  ['nariz', 'boca'], ['boca', 'comisuraIzq'], ['boca', 'comisuraDer'],
]

const brillantes = new Set(['ojoIzq', 'ojoDer', 'nariz', 'placa'])

// Estrellitas de relleno, fijas para que no cambien en cada render
const polvo = Array.from({ length: 34 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453
  const b = Math.sin(i * 78.233) * 12345.6789
  return [8 + (a - Math.floor(a)) * 184, 8 + (b - Math.floor(b)) * 200, 0.4 + ((a * b) % 1 + 1) % 1 * 0.8]
})

function ConstelacionKamala({ pequena = false }) {
  const capa = useRef(null)

  useEffect(() => {
    if (pequena) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let pendiente = false
    const mover = () => {
      pendiente = false
      const y = Math.min(window.scrollY, window.innerHeight)
      if (capa.current) {
        capa.current.style.transform = `translateY(${y * 0.18}px) scale(${1 + y * 0.0005}) rotate(${y * 0.003}deg)`
        capa.current.style.opacity = String(1 - y / (window.innerHeight * 1.3))
      }
    }
    const alScroll = () => {
      if (!pendiente) {
        pendiente = true
        requestAnimationFrame(mover)
      }
    }
    window.addEventListener('scroll', alScroll, { passive: true })
    return () => window.removeEventListener('scroll', alScroll)
  }, [pequena])

  return (
    <figure className={pequena ? 'constelacion constelacion-pequena' : 'constelacion'} ref={capa}>
      <svg viewBox="0 0 200 212" role="img" aria-label="Constelación con la forma de la cara de Kamala, la perrita de STRK Tech">
        <defs>
          <radialGradient id="halo">
            <stop offset="0" stopColor="#F1EDF8" stopOpacity="0.9" />
            <stop offset="0.35" stopColor="#C9B8F0" stopOpacity="0.35" />
            <stop offset="1" stopColor="#C9B8F0" stopOpacity="0" />
          </radialGradient>
        </defs>
        {polvo.map(([x, y, r], i) => (
          <circle key={'p' + i} cx={x} cy={y} r={r} className="polvo" style={{ '--i': i }} />
        ))}
        {lineas.map(([a, b], i) => (
          <line
            key={a + b}
            x1={puntos[a][0]} y1={puntos[a][1]} x2={puntos[b][0]} y2={puntos[b][1]}
            pathLength="1" className="trazo" style={{ '--i': i }}
          />
        ))}
        <line x1="100" y1="170" x2="100" y2="196" pathLength="1" className="trazo trazo-collar" style={{ '--i': lineas.length }} />
        {Object.entries(puntos).map(([nombre, [x, y]], i) => (
          <g key={nombre} className="astro" style={{ '--i': i }}>
            {brillantes.has(nombre) && <circle cx={x} cy={y} r="9" fill="url(#halo)" />}
            <circle cx={x} cy={y} r={brillantes.has(nombre) ? 2.6 : 1.8} className="astro-nucleo" />
          </g>
        ))}
      </svg>
      {!pequena && (
        <figcaption>
          <span className="constelacion-nombre">Constelación Kamala</span>
          <span>la guardiana de tus equipos</span>
        </figcaption>
      )}
    </figure>
  )
}

export default ConstelacionKamala
