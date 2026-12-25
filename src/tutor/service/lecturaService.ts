/* Ayuda de lectura. Siempre el mismo código: acción = marcador, número o cuenta = azul, idea clave = subrayado. */
export interface Trozo { tipo: 'texto' | 'accion' | 'num' | 'idea' | 'fraccion'; texto: string; cola?: string }

const FRACCION = /(\[\[.*?\]\])/
const ACCION = /(?<!\p{L})(?<!no\s)(compruebo|adapto|reemplazo|resto|divido|sumo|multiplico|reparto|tomo|busco|pinto|parto|junto|doy|quito|reparte|cambia|mira|dibuja|imagina|haz)(?!\p{L})/iu
const PARTES = /(\d+x?(?:\s[+−×÷=]\s\d+x?)+|[+−]\s\d+|(?<!\p{L})\d*x(?!\p{L})|\d+)|(números? de (?:arriba|abajo)|(?:los|en los) dos lados|(?:partes|grupos|saltos) iguales|(?:el )?mismo número (?:arriba|abajo)|lo mismo|es mayor|igual que al inicio|lo que (?:le )?queda|lo que regala|una sola x|no se suman?|no cambia|más (?:grande|pequeña|pintada)s?|numerador|denominador)/giu

/* Separa las fracciones del texto. El signo que sigue a una fracción se queda con ella, para que no bajen a líneas distintas. */
export function separar(texto: string): Trozo[] {
  const trozos: Trozo[] = []
  for (const t of texto.split(FRACCION)) {
    const antes = trozos.at(-1)
    if (FRACCION.test(t)) trozos.push({ tipo: 'fraccion', texto: t.slice(2, -2) })
    else if (antes?.tipo === 'fraccion' && /^[.,:?]/.test(t)) { antes.cola = t[0]; if (t.length > 1) trozos.push({ tipo: 'texto', texto: t.slice(1) }) }
    else if (t) trozos.push({ tipo: 'texto', texto: t })
  }
  return trozos
}
function marcarPartes(texto: string): Trozo[] {
  const trozos: Trozo[] = []
  let desde = 0
  for (const m of texto.matchAll(PARTES)) {
    if (m.index > desde) trozos.push({ tipo: 'texto', texto: texto.slice(desde, m.index) })
    trozos.push({ tipo: m[1] ? 'num' : 'idea', texto: m[0] }); desde = m.index + m[0].length
  }
  if (desde < texto.length) trozos.push({ tipo: 'texto', texto: texto.slice(desde) })
  return trozos
}
/* Una lista por oración: cada oración va en su propia línea y lleva como máximo una acción marcada. */
export const resaltar = (texto: string): Trozo[][] => texto.split(/(?<=[.?])\s+(?=[\p{Lu}¿\d[])/u).map(oracion => {
  let marcada = false
  return separar(oracion).flatMap(t => {
    const m = t.tipo === 'texto' && !marcada ? ACCION.exec(t.texto) : null
    if (t.tipo !== 'texto') return [t]
    if (!m) return marcarPartes(t.texto)
    marcada = true
    return [...marcarPartes(t.texto.slice(0, m.index)), { tipo: 'accion' as const, texto: m[0] }, ...marcarPartes(t.texto.slice(m.index + m[0].length))]
  })
})
