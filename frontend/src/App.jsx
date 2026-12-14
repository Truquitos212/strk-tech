import { servicios, WHATSAPP } from './data/servicios.js'
import Estrellas from './components/Estrellas.jsx'
import ConstelacionKamala from './components/ConstelacionKamala.jsx'
import ComoFunciona from './components/ComoFunciona.jsx'
import FormularioPedido from './components/FormularioPedido.jsx'
import PiePagina from './components/PiePagina.jsx'
import Icono from './components/Icono.jsx'
import { useRevelar } from './components/useRevelar.js'

function App() {
  const elegir = (titulo) => window.dispatchEvent(new CustomEvent('strk:elegir-servicio', { detail: titulo }))
  useRevelar()

  return (
    <>
      <Estrellas />
      <a className="saltar" href="#pedido">Ir al formulario de pedido</a>

      <header className="encabezado">
        <div className="contenedor encabezado-interior">
          <a href="#" className="logo">
            <img src="/favicon.svg" alt="" width="36" height="36" className="logo-icono" />
            STRK Tech
          </a>
          <nav className="menu" aria-label="Secciones">
            <a href="#servicios">Servicios</a>
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#pedido">Pedir</a>
          </nav>
          <a className="boton boton-secundario boton-chico" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
            <Icono nombre="whatsapp" tamano={18} /> WhatsApp
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="contenedor hero-interior">
            <div className="hero-texto">
              <p className="etiqueta">Servicio técnico y páginas web en Lampa</p>
              <h1>Tu computador como nuevo, <span className="degradado">sin salir de casa.</span></h1>
              <p className="bajada">Retiro gratis en Lampa, entrega en 2 días hábiles y precios claros desde el inicio.</p>
              <div className="acciones">
                <a className="boton" href="#pedido">
                  <Icono nombre="cohete" tamano={20} /> Pide tu servicio
                </a>
                <a className="boton boton-secundario" href="#servicios">Ver servicios</a>
              </div>
              <ul className="sellos">
                <li>Retiro gratis en Lampa</li>
                <li>Listo en 2 días hábiles</li>
                <li>15 días de garantía</li>
              </ul>
            </div>
            <ConstelacionKamala />
          </div>
          <a href="#servicios" className="bajar" aria-label="Bajar a servicios"><span /></a>
        </section>

        <section id="servicios" className="contenedor revelar">
          <p className="etiqueta">Lo que hacemos</p>
          <h2 className="titulo-seccion">Servicios</h2>
          <div className="grilla">
            {servicios.map((s) => (
              <article className="tarjeta" key={s.titulo}>
                <span className="tarjeta-icono"><Icono nombre={s.icono} tamano={28} /></span>
                <h3>{s.titulo}</h3>
                <p className="precio">{s.precio}</p>
                <p className="tarjeta-detalle">{s.detalle}</p>
                <a href="#pedido" className="enlace tarjeta-pedir" onClick={() => elegir(s.titulo)}>
                  Pedir este servicio →
                </a>
              </article>
            ))}
          </div>
          <p className="nota">Fuera de Lampa: recargo de $5.000 por el retiro. Páginas web más grandes, a cotizar.</p>
        </section>

        <ComoFunciona />
        <FormularioPedido />
      </main>

      <PiePagina />
    </>
  )
}

export default App
