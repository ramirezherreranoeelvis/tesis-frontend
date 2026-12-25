import type { Fuente } from './fuentesService'
import { iaApi as api } from './iaApi'
import { armarPedido, leerEjemplo, leerExplicacion, leerGuia, type Pedido } from './iaService'

type Llamar = typeof api.pedir
let llamar: Llamar | null = null

/* Sin IA, sin internet o con una respuesta rara, el agente sigue con sus reglas. */
async function pedir<T>(pedido: Pedido, leer: (respuesta: unknown) => T | null): Promise<T | null> {
  try { return llamar && leer(await llamar(pedido)) } catch { return null }
}
export const iaManager = {
  conectar(con: Llamar | null) { llamar = con },
  encendida: () => llamar !== null,
  explicar: (duda: string, fuentes: Fuente[]) => { const p = armarPedido('duda', duda, fuentes); return pedir(p, r => leerExplicacion(r, p, fuentes)) },
  guiar: (pregunta: string, fuentes: Fuente[]) => { const p = armarPedido('guia', pregunta, fuentes); return pedir(p, r => leerGuia(r, p)) },
  ejemplificar: (pregunta: string, fuentes: Fuente[], sin: string[]) => { const p = armarPedido('ejemplo', pregunta, fuentes, sin); return pedir(p, r => leerEjemplo(r, p, fuentes)) },
}

/* ===== LA IA ESTÁ APAGADA =====
   Para encenderla, haz primero los pasos de «Encender la IA» en el README y después quita las dos barras de la línea de abajo. */
// iaManager.conectar(api.pedir)
