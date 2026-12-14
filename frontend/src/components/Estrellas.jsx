import { useEffect, useRef } from 'react'

// Fondo de estrellas en 3D: al hacer scroll hacia abajo "avanzas" entre las estrellas
// y al subir retrocedes. Mientras más rápido el scroll, más se estiran (efecto zoom/warp).
const COLORES = ['241,237,248', '201,184,240', '201,184,240', '143,194,162', '185,163,240']

function crearEstrella(zMin = 0.05) {
  return {
    x: (Math.random() * 2 - 1) * 1.2,
    y: (Math.random() * 2 - 1) * 1.2,
    z: zMin + Math.random() * (1 - zMin),
    color: COLORES[Math.floor(Math.random() * COLORES.length)],
    fase: Math.random() * Math.PI * 2,
  }
}

function Estrellas() {
  const lienzo = useRef(null)

  useEffect(() => {
    const canvas = lienzo.current
    const ctx = canvas.getContext('2d')
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let ancho = 0
    let alto = 0
    let estrellas = []
    let velocidad = 0
    let ultimoScroll = window.scrollY
    let animacion = 0
    let tiempo = 0

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      ancho = window.innerWidth
      alto = window.innerHeight
      canvas.width = ancho * dpr
      canvas.height = alto * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cantidad = Math.min(620, Math.round((ancho * alto) / 2600))
      estrellas = Array.from({ length: cantidad }, () => crearEstrella())
    }

    const proyectar = (e, z) => {
      const foco = Math.max(ancho, alto) * 0.42
      return [ancho / 2 + (e.x / z) * foco, alto / 2 + (e.y / z) * foco]
    }

    const dibujar = () => {
      ctx.clearRect(0, 0, ancho, alto)
      const avance = reducido ? 0 : 0.00035 + velocidad
      for (const e of estrellas) {
        const zAntes = e.z
        e.z -= avance
        if (e.z <= 0.04) Object.assign(e, crearEstrella(0.9))
        if (e.z > 1) Object.assign(e, crearEstrella(0.05), { z: 0.05 + Math.random() * 0.2 })
        const [x, y] = proyectar(e, e.z)
        if (x < -50 || x > ancho + 50 || y < -50 || y > alto + 50) {
          if (!reducido) Object.assign(e, crearEstrella(0.85))
          continue
        }
        const cerca = 1 - e.z
        const brillo = 0.6 + cerca * 0.4
        const titileo = reducido ? 1 : 0.75 + Math.sin(tiempo * 0.02 + e.fase) * 0.25
        const radio = 0.85 + cerca * cerca * 2.2
        ctx.fillStyle = `rgba(${e.color},${brillo * titileo})`
        if (Math.abs(velocidad) > 0.003) {
          const [xa, ya] = proyectar(e, zAntes + avance * 2)
          ctx.strokeStyle = `rgba(${e.color},${brillo * 0.6})`
          ctx.lineWidth = radio
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(xa, ya)
          ctx.lineTo(x, y)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(x, y, radio, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      velocidad *= 0.92
      tiempo++
      if (!reducido) animacion = requestAnimationFrame(dibujar)
    }

    const alScroll = () => {
      const delta = window.scrollY - ultimoScroll
      ultimoScroll = window.scrollY
      if (!reducido) velocidad = Math.max(-0.008, Math.min(0.014, velocidad + delta * 0.000022))
    }

    const alCambiarVisibilidad = () => {
      cancelAnimationFrame(animacion)
      if (!document.hidden && !reducido) animacion = requestAnimationFrame(dibujar)
    }

    ajustar()
    dibujar()
    window.addEventListener('resize', ajustar)
    window.addEventListener('scroll', alScroll, { passive: true })
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => {
      cancelAnimationFrame(animacion)
      window.removeEventListener('resize', ajustar)
      window.removeEventListener('scroll', alScroll)
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
    }
  }, [])

  return (
    <div className="cielo" aria-hidden="true">
      <div className="nebulosa" />
      <canvas ref={lienzo} className="estrellas" />
    </div>
  )
}

export default Estrellas
