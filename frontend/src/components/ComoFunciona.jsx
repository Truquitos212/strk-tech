const pasos = [
  { n: 1, titulo: 'Pides en la web', texto: 'Eliges el servicio, nos cuentas qué pasa y el horario que te acomoda. Toma 2 minutos.' },
  { n: 2, titulo: 'Retiramos tu equipo', texto: 'Gratis en Lampa. Fuera de Lampa, recargo de $5.000.' },
  { n: 3, titulo: 'Te lo devolvemos listo', texto: 'En 2 días hábiles, funcionando, con todo explicado y 15 días de garantía.' },
]

function ComoFunciona() {
  return (
    <section id="como-funciona" className="contenedor revelar">
      <p className="etiqueta">Así de simple</p>
      <h2 className="titulo-seccion">Cómo funciona</h2>
      <ol className="trayectoria">
        {pasos.map((p) => (
          <li className="planeta" key={p.n}>
            <span className="planeta-numero">{p.n}</span>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default ComoFunciona
