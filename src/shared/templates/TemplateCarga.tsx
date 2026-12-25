/* Lo que se ve mientras llegan los datos, o si no llegaron. */
export default function TemplateCarga({ error = '', alReintentar = () => {} }: { error?: string; alReintentar?: () => void }) {
  if (!error) return <p className="cargando" role="status">Cargando…</p>
  return <section className="hoja"><h2>No se pudo abrir esta página</h2><p>{error}</p><div className="acc suelta"><button className="btn pri" onClick={alReintentar}>Intentar otra vez</button></div></section>
}
