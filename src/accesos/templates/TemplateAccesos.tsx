import { useState } from 'react'
import { Cabecera } from '@/shared/components/Piezas'
import type { Persona, Seccion } from '@/shared/tipos'
import { FiltrosCuentas } from '../components/FiltrosCuentas'
import { TablaCuentas } from '../components/TablaCuentas'
import { VentanaAcceso, VentanaQuitar } from '../components/VentanasCuenta'
import type { Cuenta, FiltroCuentas } from '../service/accesosService'

const CUENTAS: Cuenta[] = [
  { id: 'd4', nombre: 'Silvia Ramos Ibarra', usuario: 'sramos', rol: 'docente', estado: 'pendiente', detalle: '', seccionId: '', hijos: [] },
  { id: 'a1', nombre: 'Mateo Rojas Silva', usuario: 'alumno', rol: 'alumno', estado: 'activo', detalle: '6.º A', seccionId: 's1', hijos: [] },
]
const SECCIONES: Seccion[] = [{ id: 's1', anio: 2026, nombre: '6.º A' }]
const TODAS: FiltroCuentas = { busca: '', rol: 'todos', estado: 'todos' }

interface Props {
  cuentas?: Cuenta[]; secciones?: Seccion[]; alumnos?: Persona[]; yo?: string; filtro?: FiltroCuentas; alFiltrar?: (f: FiltroCuentas) => void
  alDarAcceso?: (c: Cuenta, d: FormData) => Promise<string>; alQuitarAcceso?: (c: Cuenta) => Promise<string>
}
export default function TemplateAccesos({ cuentas = CUENTAS, secciones = SECCIONES, alumnos = [], yo = '', filtro = TODAS, alFiltrar = () => {}, alDarAcceso = async () => '', alQuitarAcceso = async () => '' }: Props) {
  const [valida, setValida] = useState<Cuenta | null>(null), [quita, setQuita] = useState<Cuenta | null>(null)
  return <><Cabecera titulo="Accesos" sub="Decide quién puede entrar a la plataforma." />
    <section className="hoja"><FiltrosCuentas filtro={filtro} alFiltrar={alFiltrar} /><TablaCuentas cuentas={cuentas} yo={yo} alValidar={setValida} alQuitar={setQuita} /></section>
    {valida && <VentanaAcceso cuenta={valida} secciones={secciones} alumnos={alumnos} alAceptar={d => alDarAcceso(valida, d)} alCerrar={() => setValida(null)} />}
    {quita && <VentanaQuitar cuenta={quita} alAceptar={() => alQuitarAcceso(quita)} alCerrar={() => setQuita(null)} />}</>
}
