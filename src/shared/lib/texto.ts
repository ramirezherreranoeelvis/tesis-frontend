export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
export const primerNombre = (nombre: string) => nombre.split(' ')[0]
export const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const porNombre = (a: { nombre: string }, b: { nombre: string }) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true })
export const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export const peso = (n: number) => !n ? '' : n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`
export const extension = (nombre: string) => (/\.([a-z0-9]+)$/i.exec(nombre)?.[1] ?? '').toLowerCase()
export const agrupar = <T,>(lista: T[], clave: (x: T) => string) => {
  const grupos = new Map<string, T[]>()
  for (const x of lista) { const k = clave(x), g = grupos.get(k); if (g) g.push(x); else grupos.set(k, [x]) }
  return grupos
}
/* Lee un campo de texto de un formulario, sin espacios a los lados. */
export const campo = (d: FormData, nombre: string) => String(d.get(nombre) ?? '').trim()
export const archivosDe = (d: FormData, nombre = 'archivos') => d.getAll(nombre).filter((f): f is File => f instanceof File && f.name !== '')
