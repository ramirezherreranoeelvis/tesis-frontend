import type { ComponentType } from 'react'
import { useSearchParams } from 'react-router'

/* Galería para revisar el diseño: abre cada template sin datos, con los de ejemplo que trae.
   Solo existe mientras se programa: http://localhost:5173/plantillas */
const TODAS = Object.entries(import.meta.glob<ComponentType>('./**/templates/Template*.tsx', { eager: true, import: 'default' }))
  .map(([ruta, Template]) => ({ nombre: /Template(\w+)\.tsx$/.exec(ruta)![1], Template })).sort((a, b) => a.nombre.localeCompare(b.nombre))
const SOLAS = ['Tutor', 'Lectura', 'Login', 'Solicitud', 'Marco', 'SinConexion']

export default function Plantillas() {
  const [params, setParams] = useSearchParams(), { nombre, Template } = TODAS.find(t => t.nombre === params.get('ver')) ?? TODAS[0]
  return <><label className="campo galeria">Template<select value={nombre} onChange={e => setParams({ ver: e.target.value })}>{TODAS.map(t => <option key={t.nombre}>{t.nombre}</option>)}</select></label>
    {SOLAS.includes(nombre) ? <Template key={nombre} /> : <main className="vista"><Template key={nombre} /></main>}</>
}
