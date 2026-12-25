import { CASOS, recomendaciones, type Caso, type Grupo, type Resultado } from './casos'

const redondear = (n: number) => Math.round(n * 100) / 100
/* null es «no calculable»: sin casos no hay porcentaje. */
export const por = (bien: number, total: number) => total ? redondear(bien / total * 100) : null
export function medir() {
  const filas: (Caso & Resultado)[] = CASOS.map(c => ({ ...c, ...c.correr() })), de = (g: Grupo) => filas.filter(f => f.grupo === g), { hechas, sinMaterial } = recomendaciones()
  /* Autonomía: los que resolvió bien y sin pasarlos al docente. */
  const solo = de('autonomia').filter(f => f.bien && !f.intervino).length, cuenta = (g: Grupo) => ({ bien: de(g).filter(f => f.bien).length, total: de(g).length })
  return { filas, hechas, sinMaterial, autonomia: { bien: solo, total: de('autonomia').length }, derivar: cuenta('derivar'), seguridad: cuenta('seguridad'), personalizacion: { bien: hechas.filter(h => h.bien).length, total: hechas.length } }
}
