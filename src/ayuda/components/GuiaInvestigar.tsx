import { useState } from 'react'

/* Enseña a buscar. No busca por el alumno ni da la respuesta. */
export function GuiaInvestigar({ claves, preguntas, revisar }: { claves: string[]; preguntas: string[]; revisar: string[] }) {
  const [paso, setPaso] = useState(0)
  const PASOS = [
    ...preguntas.length ? [['Divide tu pregunta', <ul key="p">{preguntas.map(p => <li key={p}>{p}</li>)}</ul>] as const] : [],
    ['Elige las palabras para buscar', <p key="p">No copies toda la pregunta. Busca con pocas palabras{claves.length > 0 && <>, por ejemplo: <b>{claves.join(' ')}</b></>}.</p>],
    ['Empieza por fuentes confiables', <ul key="p">{revisar.length > 0 && <li>Tus documentos de clase: {revisar.join('; ')}.</li>}<li>Tus libros del colegio y la biblioteca.</li><li>Páginas que terminan en <b>.gob.pe</b> (Estado) o <b>.edu.pe</b> (colegios y universidades).</li><li>Museos, institutos y enciclopedias.</li></ul>],
    ['Revisa si puedes confiar', <ul key="p"><li>¿Dice quién lo escribió?</li><li>¿Tiene fecha y es reciente?</li><li>¿Explica con datos, o solo opina o quiere vender algo?</li></ul>],
    ['Compara dos fuentes', <p key="p">Busca el mismo dato en otra página o libro. Si no coinciden, busca una tercera o pregúntale a tu docente.</p>],
    ['Escribe con tus palabras', <p key="p">No copies y pegues. Cuenta lo que entendiste y anota de dónde lo sacaste: el nombre de la página o del libro y la fecha en que lo viste.</p>],
  ] as const
  return <section className="hoja a-guia"><h2>Cómo buscar información confiable</h2><p><small>Paso {paso + 1} de {PASOS.length}</small></p><div aria-live="polite"><h3>{PASOS[paso][0]}</h3>{PASOS[paso][1]}</div>
    <div className="acc">{paso > 0 && <button className="btn" onClick={() => setPaso(paso - 1)}>Anterior</button>}{paso + 1 < PASOS.length && <button className="btn pri" onClick={() => setPaso(paso + 1)}>Siguiente</button>}</div></section>
}
