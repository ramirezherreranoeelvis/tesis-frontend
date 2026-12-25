import { useState } from 'react'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { accesosManager } from '../manager/accesosManager'
import type { Cuenta, FiltroCuentas } from '../service/accesosService'
import TemplateAccesos from '../templates/TemplateAccesos'

export default function PageAccesos() {
  useTitulo('Accesos')
  const { perfil } = useSesion(), avisar = useAvisar()
  const { datos, error, recargar } = useCarga(accesosManager.obtener)
  const [filtro, setFiltro] = useState<FiltroCuentas>({ busca: '', rol: 'todos', estado: 'todos' })
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />

  const darAcceso = (cuenta: Cuenta, d: FormData) => intentar(async () => {
    await accesosManager.darAcceso(cuenta, { seccion: campo(d, 'seccion'), hijos: d.getAll('hijos').map(String) })
    avisar(cuenta.estado === 'activo' ? 'Datos guardados.' : `${cuenta.nombre} ya puede entrar.`)
    await recargar()
  })
  const quitarAcceso = (cuenta: Cuenta) => intentar(async () => { await accesosManager.quitarAcceso(cuenta); await recargar() })

  return <TemplateAccesos {...datos} cuentas={accesosManager.filtrar(datos.cuentas, filtro)} yo={perfil.id} filtro={filtro} alFiltrar={setFiltro} alDarAcceso={darAcceso} alQuitarAcceso={quitarAcceso} />
}
