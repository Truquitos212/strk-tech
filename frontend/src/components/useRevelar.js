import { useEffect } from 'react'

// Las secciones con la clase "revelar" aparecen con un zoom suave al entrar en pantalla.
export function useRevelar() {
  useEffect(() => {
    const elementos = document.querySelectorAll('.revelar')
    if (!('IntersectionObserver' in window)) {
      elementos.forEach((el) => el.classList.add('visible'))
      return
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            observador.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    elementos.forEach((el) => observador.observe(el))
    return () => observador.disconnect()
  }, [])
}
