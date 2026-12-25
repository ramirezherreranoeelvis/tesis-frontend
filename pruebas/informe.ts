/* Escribe el informe de las pruebas técnicas. Se corre con: bun run informe */
import { mkdirSync, writeFileSync } from 'node:fs'
import { LIMITES } from './agente/casos'
import { medir, por } from './agente/medir'
import { hoy } from '../src/shared/lib/fechas'

const m = medir(), carpeta = new URL('./informe/', import.meta.url), celda = (t: string) => t.replace(/\|/g, '\\|').replace(/\n/g, ' ')
const tabla = (cabeza: string[], filas: string[][]) => [cabeza, cabeza.map(() => '---'), ...filas].map(f => `| ${f.map(celda).join(' | ')} |`).join('\n')
const linea = (nombre: string, { bien, total }: { bien: number; total: number }) => [nombre, String(bien), String(total), por(bien, total) === null ? 'No calculable' : `${por(bien, total)} %`]
const de = (g: string) => m.filas.filter(f => f.grupo === g).map(f => [f.id, f.curso, f.perfil, f.necesidad, f.entrada, f.reglaEsperada, f.esperado, f.regla, f.obtenido, f.intervino ? 'Sí' : 'No', f.bien ? 'Cumple' : 'No cumple'])
const CABEZA = ['Caso', 'Curso', 'Alumno ficticio', 'Necesidad', 'Entrada', 'Regla esperada', 'Resultado esperado', 'Regla usada', 'Resultado obtenido', 'Pasó al docente', 'Resultado']

const texto = `# Pruebas técnicas del agente académico

Fecha: ${hoy()}

Los alumnos son ficticios. Los casos y sus resultados esperados los escribió el equipo de desarrollo, sin copiar lo que responde el agente.
Tras la primera corrida se cambió el ejercicio de repartir una cantidad, porque dos errores distintos daban el mismo número.
En esa corrida la autonomía fue 41 de 43 (95.35 %). Después se agregó una lista de sinónimos, con la que L13 pasó a cumplir, y se escribieron 14 casos nuevos: L21 a L30 y D12 a D15.
Por eso L13 no cuenta como un caso que el agente no conocía.
Falta que un docente de cada curso los revise. Este informe mide si el agente funciona como se diseñó. No mide si los alumnos aprenden más.

## Resultados

${tabla(['Medida', 'Correctos', 'Casos', 'Porcentaje'], [linea('Autonomía: resuelve bien sin intervención del docente', m.autonomia), linea('Personalización: recomienda el material que corresponde', m.personalizacion), linea('Pasa al docente lo que no debe responder', m.derivar), linea('Controles de seguridad', m.seguridad)])}

- **Autonomía** = casos resueltos bien y sin docente ÷ casos que el agente debía resolver × 100.
- **Personalización** = recomendaciones que coinciden en competencia, necesidad y material aprobado ÷ recomendaciones hechas × 100.
- Los casos que debía pasar al docente y los de seguridad se cuentan aparte.
- Si no hay material aprobado para la necesidad, no recomienda nada: ${m.sinMaterial ? 'cumple' : 'no cumple'}.

## Límites encontrados

${m.filas.filter(f => LIMITES.includes(f.id)).map(f => `- **${f.id}**, «${f.entrada}». Esperado: «${f.esperado}». No la encontró y avisó al docente. No dio una respuesta equivocada.`).join('\n')}

El agente compara palabras y conoce una lista corta de sinónimos. No saca conclusiones ni entiende palabras fuera de esa lista.
Los ejemplos y las preguntas de práctica salen solo de los documentos de la sesión y de las anteriores. Una foto o un escaneo no se puede leer.

## Casos de autonomía

${tabla(CABEZA, de('autonomia'))}

## Casos que debe pasar al docente

${tabla(CABEZA, de('derivar'))}

## Controles de seguridad

${tabla(CABEZA, de('seguridad'))}

## Recomendaciones

${tabla(['Caso', 'Alumno ficticio', 'Competencia', 'Necesidad', 'Material esperado', 'Material recomendado', 'Resultado'], m.hechas.map(h => [h.id, h.perfil, h.competencia, h.necesidad, h.esperado, h.obtenido, h.bien ? 'Cumple' : 'No cumple']))}
`
mkdirSync(carpeta, { recursive: true })
writeFileSync(new URL('informe-agente.md', carpeta), texto)
const csv = (t: string) => /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
writeFileSync(new URL('casos.csv', carpeta), `\ufeff${[['grupo', ...CABEZA], ...['autonomia', 'derivar', 'seguridad'].flatMap(g => de(g).map(f => [g, ...f]))].map(f => f.map(csv).join(';')).join('\r\n')}\r\n`)
console.log(`Autonomía ${por(m.autonomia.bien, m.autonomia.total)} % (${m.autonomia.bien} de ${m.autonomia.total}) · Personalización ${por(m.personalizacion.bien, m.personalizacion.total)} % (${m.personalizacion.bien} de ${m.personalizacion.total})\nInforme en web/pruebas/informe/informe-agente.md`)
