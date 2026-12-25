import { expect, test } from 'bun:test'
import { NECESIDADES } from '../src/shared/constantes'
import { ERRORES_PROBADOS, LIMITES } from './agente/casos'
import { medir } from './agente/medir'

const m = medir()
test('cada error que el docente puede elegir tiene un alumno ficticio que lo comete', () => {
  const probados = new Set(ERRORES_PROBADOS.map(e => e[3])), faltan = Object.values(NECESIDADES).flat().filter(n => !probados.has(n))
  expect(faltan).toEqual([])
  expect(ERRORES_PROBADOS.every(([tema, , , error]) => NECESIDADES[tema].includes(error))).toBe(true)
})
for (const f of m.filas) if (LIMITES.includes(f.id)) test(`${f.id} · límite conocido: ${f.entrada}`, () => { expect([f.bien, f.intervino, f.regla]).toEqual([false, true, 'R11 · Derivar una pregunta']) })
else test(`${f.id} · ${f.entrada}`, () => { expect(`${f.regla} | ${f.obtenido} | ${f.bien}`).toBe(`${f.regla} | ${f.obtenido} | true`); expect(f.regla).toBe(f.reglaEsperada) })
test('recomienda el material aprobado para el error, y nada si no hay', () => { expect(m.personalizacion).toEqual({ bien: 14, total: 14 }); expect(m.sinMaterial).toBe(true) })
