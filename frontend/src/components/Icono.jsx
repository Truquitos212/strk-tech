// Íconos de línea simples, en el mismo trazo que la constelación.
const trazos = {
  formateo: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
      <path d="M15 10a3 3 0 1 1-1-2.2M15 6.5V8h-1.5" />
    </>
  ),
  windows: (
    <>
      <path d="M3 5.5 10.5 4.5v7H3zM13 4.2 21 3v8.5h-8zM3 12.5h7.5v7L3 18.5zM13 12.5h8V21l-8-1.2z" />
    </>
  ),
  armado: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </>
  ),
  web: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 8.5h18M6 6.3h.01M8.5 6.3h.01" />
      <path d="M7 12.5h6M7 15.5h10" />
    </>
  ),
  otro: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8h.01" />
    </>
  ),
  cohete: (
    <>
      <path d="M12 3c3 2 4.5 5.5 4 10l-2.5 2.5h-3L8 13c-.5-4.5 1-8 4-10z" />
      <circle cx="12" cy="9" r="1.6" />
      <path d="M8 13l-2.5 2 1 3.5L9.5 16M16 13l2.5 2-1 3.5-3-2.5M11 19.5l1 1.5 1-1.5" />
    </>
  ),
  camara: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" />
    </>
  ),
  facebook: <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V9a.5.5 0 0 1 .5-.5z" />,
  whatsapp: (
    <>
      <path d="M4 20l1.2-3.8A8 8 0 1 1 8 19z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-1.5-1-2-2l1-1-1-2z" />
    </>
  ),
}

function Icono({ nombre, tamano = 24 }) {
  return (
    <svg
      viewBox="0 0 24 24" width={tamano} height={tamano} fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="icono"
    >
      {trazos[nombre]}
    </svg>
  )
}

export default Icono
