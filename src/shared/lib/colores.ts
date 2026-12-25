import type { CSSProperties } from 'react'

const COLORES: Record<string, string> = {
  'Matemática': '#2b55c4',
  'Comunicación': '#c2410c',
  'Ciencia y Tecnología': '#157f4a',
  'Personal Social': '#7c3fc4',
  'Inglés': '#946400',
  'Arte y Cultura': '#c0246b',
}
/* Un curso que no está en la lista toma siempre el mismo color, según su nombre. */
const OTROS = ['#0b7285', '#5b4b8a', '#a13d2d', '#3b6e22', '#7a4a12']
const deNombre = (n: string) => [...n].reduce((s, c) => s + c.charCodeAt(0), 0)

export const colorCurso = (nombre: string) => ({ '--c': COLORES[nombre] ?? OTROS[deNombre(nombre) % OTROS.length] }) as CSSProperties
export const CURSOS_CONOCIDOS = Object.keys(COLORES)
