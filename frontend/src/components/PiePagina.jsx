import { WHATSAPP, CORREO, INSTAGRAM, FACEBOOK } from '../data/servicios.js'
import Icono from './Icono.jsx'

function PiePagina() {
  const redes = [
    { nombre: 'WhatsApp', url: WHATSAPP, icono: 'whatsapp' },
    { nombre: 'Instagram', url: INSTAGRAM, icono: 'instagram' },
    { nombre: 'Facebook', url: FACEBOOK, icono: 'facebook' },
  ].filter((r) => r.url)

  return (
    <footer className="pie">
      <div className="contenedor pie-interior">
        <div>
          <p className="logo">
            <img src="/favicon.svg" alt="" width="32" height="32" className="logo-icono" />
            STRK Tech
          </p>
          <p>Servicio técnico y páginas web en Lampa.</p>
          <p className="aviso">Hecho en Lampa, bajo la constelación Kamala.</p>
        </div>
        <div className="pie-contacto">
          <ul className="redes">
            {redes.map((r) => (
              <li key={r.nombre}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nombre}>
                  <Icono nombre={r.icono} tamano={22} />
                </a>
              </li>
            ))}
          </ul>
          <a href={'mailto:' + CORREO}>{CORREO}</a>
          <a href="/privacidad/">Política de privacidad</a>
        </div>
      </div>
    </footer>
  )
}

export default PiePagina
