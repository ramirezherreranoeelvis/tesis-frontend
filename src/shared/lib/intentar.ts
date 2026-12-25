/* Ejecuta algo que puede fallar y devuelve el mensaje para mostrar, o vacío si salió bien. */
export async function intentar(accion: () => Promise<unknown>): Promise<string> {
  try { await accion(); return '' } catch (e) { return e instanceof Error && e.message ? e.message : 'Algo salió mal. Inténtalo otra vez.' }
}
