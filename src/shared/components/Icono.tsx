const FORMAS = {
  panel: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  cursos: <><path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M9 8h6" /></>,
  horario: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  accesos: <><path d="M12 3l8 3v6c0 5-3.5 7.500-8 9-4.500-1.500-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  mensajes: <path d="M4 5h16v12H9l-5 4z" />,
  colegio: <><path d="M3 21h18M5 21V9l7-5 7 5v12" /><path d="M10 21v-6h4v6" /></>,
  campana: <path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0" />,
  perfil: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.500-7 8-7s8 3 8 7" /></>,
  recursos: <><path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2z" /><path d="M12 6v14" /></>,
  archivo: <><path d="M6 2h8l5 5v15H6z" /><path d="M14 2v5h5" /></>,
  nota: <path d="M4 20l1-5L16 4l4 4L9 19z" />,
  tarea: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 3h6v3H9zM9 13l2 2 4-4" /></>,
  calificacion: <path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z" />,
  ver: <><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>,
  ocultar: <><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /><path d="M4 20L20 4" /></>,
}
export type NombreIcono = keyof typeof FORMAS

export function Icono({ nombre, tamano = 24 }: { nombre: NombreIcono; tamano?: number }) {
  return <svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{FORMAS[nombre]}</svg>
}
