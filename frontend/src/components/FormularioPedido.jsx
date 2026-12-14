import { useEffect, useMemo, useRef, useState } from 'react'
import { servicios, OTRO, WHATSAPP } from '../data/servicios.js'
import Icono from './Icono.jsx'
import ConstelacionKamala from './ConstelacionKamala.jsx'

const API = import.meta.env.VITE_API_URL
const BORRADOR = 'strk-borrador-pedido'
const vacio = { nombre: '', telefono: '', correo: '', comuna: 'Lampa', direccion: '', servicio: '', descripcion: '', horario: '', acepta: false, sitio: '' }
const MAX_FOTOS = 3
const MAX_BYTES = 5 * 1024 * 1024
const opciones = [...servicios, OTRO]

const horarios = [
  { valor: 'Mañana', texto: 'Mañana', rango: '9:00 a 13:00' },
  { valor: 'Tarde', texto: 'Tarde', rango: '14:00 a 18:00' },
  { valor: 'Noche', texto: 'Noche', rango: '18:00 a 21:00' },
]

const pasos = [
  { titulo: '¿Qué necesitas?', ayuda: 'Elige una opción. Si no sabes bien, elige "No estoy seguro" y te ayudamos.', campos: ['servicio'] },
  { titulo: 'Cuéntanos qué pasa', ayuda: 'Con dos o tres frases basta. Si puedes, agrega fotos: nos ayudan a darte un precio más exacto.', campos: ['descripcion', 'fotos'] },
  { titulo: '¿Dónde y cuándo?', ayuda: 'El retiro es gratis en Lampa. En otras comunas tiene un recargo de $5.000.', campos: ['comuna', 'direccion', 'horario'] },
  { titulo: '¿Cómo te contactamos?', ayuda: 'Te escribimos para coordinar. Tus datos se usan solo para este servicio.', campos: ['nombre', 'telefono', 'correo', 'acepta'] },
  { titulo: 'Revisa y envía', ayuda: 'Si algo está mal, toca "Cambiar" y lo corriges.', campos: [] },
]

function validar(d, fotos) {
  const e = {}
  if (d.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre.'
  if (!/^(\+?56)?9\d{8}$/.test(d.telefono.replace(/[\s-]/g, ''))) e.telefono = 'Usa un celular chileno, por ejemplo 9 1234 5678.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = 'Revisa tu correo.'
  if (!d.comuna.trim()) e.comuna = 'Escribe tu comuna.'
  if (d.direccion.trim().length < 5) e.direccion = 'Escribe la dirección completa (calle y número).'
  if (!d.servicio) e.servicio = 'Elige una opción para seguir.'
  if (d.descripcion.trim().length < 10) e.descripcion = 'Cuéntanos un poco más (mínimo 10 caracteres).'
  if (!d.horario) e.horario = 'Elige un horario.'
  if (fotos.length > MAX_FOTOS) e.fotos = 'Máximo 3 fotos.'
  else if (fotos.some((f) => !f.type.startsWith('image/'))) e.fotos = 'Solo se aceptan imágenes.'
  else if (fotos.some((f) => f.size > MAX_BYTES)) e.fotos = 'Cada foto debe pesar menos de 5 MB.'
  if (!d.acepta) e.acepta = 'Necesitamos tu autorización para usar tus datos.'
  return e
}

function leerBorrador() {
  try {
    const guardado = JSON.parse(localStorage.getItem(BORRADOR) || 'null')
    return guardado ? { ...vacio, ...guardado, sitio: '' } : vacio
  } catch {
    return vacio
  }
}

function Campo({ id, etiqueta, error, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {error && <p className="error" id={id + '-error'}>{error}</p>}
    </div>
  )
}

function Progreso({ actual }) {
  return (
    <div className="progreso" aria-hidden="true">
      <div className="progreso-linea"><span style={{ width: `${(actual / (pasos.length - 1)) * 100}%` }} /></div>
      <ol>
        {pasos.map((p, i) => (
          <li key={p.titulo} className={i < actual ? 'hecho' : i === actual ? 'actual' : ''}>
            <span className="progreso-astro" />
          </li>
        ))}
      </ol>
    </div>
  )
}

function FormularioPedido() {
  const [datos, setDatos] = useState(leerBorrador)
  const [fotos, setFotos] = useState([])
  const [paso, setPaso] = useState(0)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [numero, setNumero] = useState(null)
  const titulo = useRef(null)
  const primerRender = useRef(true)

  const opcion = opciones.find((o) => o.titulo === datos.servicio || (o === OTRO && datos.servicio === 'Otro'))
  const esWeb = Boolean(opcion?.web)
  const otraComuna = datos.comuna.trim().toLowerCase() !== 'lampa'

  // Si eligen un servicio desde las tarjetas de arriba, lo marcamos acá y saltamos al paso 2
  useEffect(() => {
    const alElegir = (ev) => {
      setDatos((d) => ({ ...d, servicio: ev.detail }))
      setErrores({})
      setPaso(1)
    }
    window.addEventListener('strk:elegir-servicio', alElegir)
    return () => window.removeEventListener('strk:elegir-servicio', alElegir)
  }, [])

  // Guardamos un borrador para que no pierdan lo escrito si cierran la página
  useEffect(() => {
    try {
      const { sitio: _sitio, ...resto } = datos
      localStorage.setItem(BORRADOR, JSON.stringify(resto))
    } catch {
      /* sin almacenamiento disponible */
    }
  }, [datos])

  // Al cambiar de paso, llevamos el foco al título (lectores de pantalla y teclado)
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false
      return
    }
    titulo.current?.focus({ preventScroll: true })
    titulo.current?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [paso, numero])

  const vistas = useMemo(() => fotos.map((f) => URL.createObjectURL(f)), [fotos])
  useEffect(() => () => vistas.forEach((u) => URL.revokeObjectURL(u)), [vistas])

  const cambiar = (ev) => {
    const { name, value, type, checked } = ev.target
    setDatos({ ...datos, [name]: type === 'checkbox' ? checked : value })
    if (errores[name]) setErrores({ ...errores, [name]: undefined })
  }

  const fijar = (nombre, valor) => {
    setDatos({ ...datos, [nombre]: valor })
    if (errores[nombre]) setErrores({ ...errores, [nombre]: undefined })
  }

  const agregarFotos = (lista) => {
    const nuevas = [...fotos, ...Array.from(lista)].slice(0, MAX_FOTOS)
    setFotos(nuevas)
    setErrores({ ...errores, fotos: Array.from(lista).length + fotos.length > MAX_FOTOS ? 'Máximo 3 fotos: dejamos las primeras 3.' : undefined })
  }

  const quitarFoto = (i) => setFotos(fotos.filter((_, j) => j !== i))

  const erroresDelPaso = (n) => {
    const todos = validar(datos, fotos)
    return Object.fromEntries(Object.entries(todos).filter(([k]) => pasos[n].campos.includes(k)))
  }

  const siguiente = () => {
    const e = erroresDelPaso(paso)
    setErrores(e)
    if (Object.keys(e).length === 0) setPaso(paso + 1)
  }

  const irA = (n) => {
    setErrores({})
    setErrorGeneral('')
    setPaso(n)
  }

  const enviar = async (ev) => {
    ev.preventDefault()
    if (paso < pasos.length - 1) {
      siguiente()
      return
    }
    if (datos.sitio) return
    const encontrados = validar(datos, fotos)
    setErrores(encontrados)
    setErrorGeneral('')
    if (Object.keys(encontrados).length > 0) {
      const pasoConError = pasos.findIndex((p) => p.campos.some((c) => encontrados[c]))
      if (pasoConError >= 0) setPaso(pasoConError)
      return
    }

    const fd = new FormData()
    Object.entries(datos).forEach(([k, v]) => fd.append(k, String(v)))
    fotos.forEach((f) => fd.append('fotos', f))

    setEnviando(true)
    try {
      const r = await fetch(API + '/api/pedidos', { method: 'POST', body: fd })
      const respuesta = await r.json()
      if (!r.ok) {
        if (respuesta.errores) setErrores(respuesta.errores)
        setErrorGeneral(respuesta.error || 'Revisa los datos marcados.')
        return
      }
      try { localStorage.removeItem(BORRADOR) } catch { /* nada */ }
      setNumero(respuesta.numero)
    } catch {
      setErrorGeneral('No pudimos conectar con el servidor. Intenta de nuevo en un rato o escríbenos por WhatsApp.')
    } finally {
      setEnviando(false)
    }
  }

  const reiniciar = () => {
    setDatos(vacio)
    setFotos([])
    setErrores({})
    setErrorGeneral('')
    setNumero(null)
    setPaso(0)
  }

  const aria = (campo) => ({ 'aria-invalid': errores[campo] ? true : undefined, 'aria-describedby': errores[campo] ? campo + '-error' : undefined })

  if (numero) {
    return (
      <section id="pedido" className="contenedor seccion-pedido">
        <div className="panel confirmacion" aria-live="polite">
          <ConstelacionKamala pequena />
          <h2 tabIndex={-1} ref={titulo}>¡Pedido #{numero} en órbita!</h2>
          <p>Te mandamos la confirmación a <strong>{datos.correo}</strong>. Te vamos a escribir al <strong>{datos.telefono}</strong> para coordinar.</p>
          <p className="aviso">¿Te urge? Escríbenos por <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a> y menciona tu número de pedido.</p>
          <button type="button" className="boton boton-secundario" onClick={reiniciar}>Hacer otro pedido</button>
        </div>
      </section>
    )
  }

  const p = pasos[paso]

  return (
    <section id="pedido" className="contenedor seccion-pedido revelar">
      <p className="etiqueta">Pide tu servicio</p>
      <h2 className="titulo-seccion">Tu pedido en 5 pasos cortitos</h2>

      <form className="panel asistente" onSubmit={enviar} noValidate>
        <Progreso actual={paso} />
        <p className="paso-contador">Paso {paso + 1} de {pasos.length}</p>
        <h3 tabIndex={-1} ref={titulo} className="paso-titulo">{p.titulo}</h3>
        <p className="paso-ayuda">{p.ayuda}</p>

        <div className="paso-cuerpo" key={paso}>
          {paso === 0 && (
            <fieldset className="opciones" aria-describedby={errores.servicio ? 'servicio-error' : undefined}>
              <legend className="solo-lectores">Servicio</legend>
              {opciones.map((o) => {
                const valor = o === OTRO ? 'Otro' : o.titulo
                return (
                  <label key={o.titulo} className={datos.servicio === valor ? 'opcion elegida' : 'opcion'}>
                    <input type="radio" name="servicio" value={valor} checked={datos.servicio === valor} onChange={cambiar} />
                    <Icono nombre={o.icono} tamano={28} />
                    <span className="opcion-titulo">{o.titulo}</span>
                    <span className="opcion-precio">{o.precio}</span>
                  </label>
                )
              })}
              {errores.servicio && <p className="error" id="servicio-error">{errores.servicio}</p>}
            </fieldset>
          )}

          {paso === 1 && (
            <>
              <Campo id="descripcion" etiqueta={esWeb ? 'Cuéntanos de tu negocio y qué quieres en la página' : '¿Qué le pasa a tu equipo o qué necesitas?'} error={errores.descripcion}>
                <textarea id="descripcion" name="descripcion" rows="4" placeholder={opcion?.ejemplo} value={datos.descripcion} onChange={cambiar} {...aria('descripcion')} />
              </Campo>
              <div className="campo">
                <span className="etiqueta-campo">Fotos (opcional, máximo 3)</span>
                <label
                  className="zona-fotos"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); agregarFotos(e.dataTransfer.files) }}
                >
                  <input type="file" accept="image/*" multiple onChange={(ev) => { agregarFotos(ev.target.files); ev.target.value = '' }} {...aria('fotos')} />
                  <Icono nombre="camara" tamano={28} />
                  <span>{fotos.length < MAX_FOTOS ? 'Toca para subir fotos o arrástralas aquí' : 'Ya tienes 3 fotos'}</span>
                </label>
                {vistas.length > 0 && (
                  <ul className="miniaturas">
                    {vistas.map((url, i) => (
                      <li key={url}>
                        <img src={url} alt={`Foto ${i + 1}`} />
                        <button type="button" onClick={() => quitarFoto(i)} aria-label={`Quitar foto ${i + 1}`}>×</button>
                      </li>
                    ))}
                  </ul>
                )}
                {errores.fotos && <p className="error" id="fotos-error">{errores.fotos}</p>}
              </div>
            </>
          )}

          {paso === 2 && (
            <>
              <fieldset className="campo">
                <legend className="etiqueta-campo">{esWeb ? '¿En qué comuna está tu negocio?' : '¿En qué comuna retiramos?'}</legend>
                <div className="chips">
                  <button type="button" className={!otraComuna ? 'chip elegido' : 'chip'} aria-pressed={!otraComuna} onClick={() => fijar('comuna', 'Lampa')}>Lampa <small>retiro gratis</small></button>
                  <button type="button" className={otraComuna ? 'chip elegido' : 'chip'} aria-pressed={otraComuna} onClick={() => otraComuna || fijar('comuna', '')}>Otra comuna <small>+ $5.000</small></button>
                </div>
              </fieldset>
              {otraComuna && (
                <Campo id="comuna" etiqueta="¿Cuál comuna?" error={errores.comuna}>
                  <input id="comuna" name="comuna" placeholder="Ej: Colina" value={datos.comuna} onChange={cambiar} autoFocus {...aria('comuna')} />
                </Campo>
              )}
              <Campo id="direccion" etiqueta={esWeb ? 'Dirección del negocio' : 'Dirección para el retiro'} error={errores.direccion}>
                <input id="direccion" name="direccion" autoComplete="street-address" placeholder="Calle, número y depto si tiene" value={datos.direccion} onChange={cambiar} {...aria('direccion')} />
              </Campo>
              <fieldset className="campo" aria-describedby={errores.horario ? 'horario-error' : undefined}>
                <legend className="etiqueta-campo">{esWeb ? '¿A qué hora te llamamos?' : '¿A qué hora te acomoda el retiro?'}</legend>
                <div className="chips">
                  {horarios.map((h) => (
                    <button key={h.valor} type="button" className={datos.horario === h.valor ? 'chip elegido' : 'chip'} aria-pressed={datos.horario === h.valor} onClick={() => fijar('horario', h.valor)}>
                      {h.texto} <small>{h.rango}</small>
                    </button>
                  ))}
                </div>
                {errores.horario && <p className="error" id="horario-error">{errores.horario}</p>}
              </fieldset>
            </>
          )}

          {paso === 3 && (
            <>
              <Campo id="nombre" etiqueta="Tu nombre" error={errores.nombre}>
                <input id="nombre" name="nombre" autoComplete="name" value={datos.nombre} onChange={cambiar} {...aria('nombre')} />
              </Campo>
              <div className="fila-doble">
                <Campo id="telefono" etiqueta="Celular" error={errores.telefono}>
                  <input id="telefono" name="telefono" type="tel" inputMode="tel" autoComplete="tel" placeholder="9 1234 5678" value={datos.telefono} onChange={cambiar} {...aria('telefono')} />
                </Campo>
                <Campo id="correo" etiqueta="Correo" error={errores.correo}>
                  <input id="correo" name="correo" type="email" autoComplete="email" placeholder="tucorreo@gmail.com" value={datos.correo} onChange={cambiar} {...aria('correo')} />
                </Campo>
              </div>
              <div className="campo">
                <label className="check">
                  <input type="checkbox" name="acepta" checked={datos.acepta} onChange={cambiar} {...aria('acepta')} />
                  Autorizo a STRK Tech a usar mis datos solo para coordinar este servicio.
                </label>
                {errores.acepta && <p className="error" id="acepta-error">{errores.acepta}</p>}
              </div>
            </>
          )}

          {paso === 4 && (
            <dl className="resumen">
              <div><dt>Servicio</dt><dd>{datos.servicio === 'Otro' ? OTRO.titulo : datos.servicio} <span className="opcion-precio">{opcion?.precio}</span></dd><button type="button" className="enlace" onClick={() => irA(0)}>Cambiar</button></div>
              <div><dt>Detalle</dt><dd>{datos.descripcion}{fotos.length > 0 && <span className="aviso"> · {fotos.length} foto(s)</span>}</dd><button type="button" className="enlace" onClick={() => irA(1)}>Cambiar</button></div>
              <div><dt>{esWeb ? 'Negocio' : 'Retiro'}</dt><dd>{datos.direccion}, {datos.comuna} · {datos.horario}{otraComuna && <span className="aviso"> · recargo $5.000</span>}</dd><button type="button" className="enlace" onClick={() => irA(2)}>Cambiar</button></div>
              <div><dt>Contacto</dt><dd>{datos.nombre} · {datos.telefono} · {datos.correo}</dd><button type="button" className="enlace" onClick={() => irA(3)}>Cambiar</button></div>
            </dl>
          )}
        </div>

        <div className="trampa" aria-hidden="true">
          <label htmlFor="sitio">No llenar este campo</label>
          <input id="sitio" name="sitio" tabIndex={-1} autoComplete="off" value={datos.sitio} onChange={cambiar} />
        </div>

        {errorGeneral && <p className="error error-general" role="alert">{errorGeneral}</p>}

        <div className="asistente-acciones">
          {paso > 0 && <button type="button" className="boton boton-fantasma" onClick={() => irA(paso - 1)}>Atrás</button>}
          {paso < pasos.length - 1 ? (
            <button type="submit" className="boton">Siguiente</button>
          ) : (
            <button type="submit" className={enviando ? 'boton boton-despegue despegando' : 'boton boton-despegue'} disabled={enviando}>
              <Icono nombre="cohete" tamano={20} />
              {enviando ? 'Despegando...' : 'Enviar pedido'}
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export default FormularioPedido
