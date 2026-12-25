import type { Ejercicio } from '@/shared/tipos'

/* Una respuesta escrita se muestra tal como la puso el alumno: el sistema no dice si está bien. */
export function ListaEjercicios({ ejercicios }: { ejercicios: Ejercicio[] }) {
  return <ol className="ejs">{ejercicios.map((x, i) => x.ok === null ? <li key={i}>{x.texto}<blockquote>{x.respuesta}</blockquote></li>
    : <li key={i}>{x.texto}<b className={x.ok ? 'si' : 'no'}>{x.ok ? (x.intentos > 1 ? 'Bien, al segundo intento' : 'Bien') : 'Por repasar'}</b>{x.error && <small>{x.error}</small>}</li>)}</ol>
}
