import { mayuscula } from './texto'

/* Las fechas del colegio son días («2026-11-04») en hora de Lima, sin importar dónde esté la computadora. */
const LIMA = 'America/Lima'
const aDia = (d: Date) => d.toLocaleDateString('sv-SE', { timeZone: LIMA })
const objeto = (dia: string) => new Date(`${dia.slice(0, 10)}T12:00:00-05:00`)

export const hoy = () => aDia(new Date())
/* Convierte la fecha y hora que guarda la base en un día de Lima. */
export const diaDe = (momento: string) => aDia(new Date(momento))
export const sumarDias = (dia: string, n: number) => aDia(new Date(objeto(dia).getTime() + n * 86_400_000))
export const fechaCorta = (dia: string) => objeto(dia).toLocaleDateString('es-PE', { timeZone: LIMA, day: 'numeric', month: 'short' })
export const fechaLarga = (dia: string) => objeto(dia).toLocaleDateString('es-PE', { timeZone: LIMA, weekday: 'long', day: 'numeric', month: 'long' })
export const fechaTitulo = (dia: string) => mayuscula(fechaLarga(dia))
/* 1 es lunes y 7 es domingo. */
export const diaSemana = (dia: string) => objeto(dia).getUTCDay() || 7
export const horas = (inicio: string, fin: string) => [inicio, fin].map(h => h.slice(0, 5).replace(/^0/, '')).join(' – ')
