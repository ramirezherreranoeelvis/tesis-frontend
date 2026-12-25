/* Se ve solo mientras se instala el proyecto, si falta el archivo .env.local. */
export default function TemplateSinConexion() {
  return <main className="vista"><section className="hoja"><h1>Falta conectar la base de datos</h1><ol className="lista instala"><li>Copia el archivo <code>.env.example</code> con el nombre <code>.env.local</code>.</li><li>Escribe la dirección de tu proyecto de Supabase, su clave pública y el dominio de los usuarios.</li><li>Vuelve a iniciar la web con <code>bun run dev</code>.</li></ol><p>Para probar sin Supabase, usa <code>bun run demo</code>.</p></section></main>
}
