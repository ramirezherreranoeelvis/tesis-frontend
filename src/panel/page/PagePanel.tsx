import { useState } from 'react'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { panelManager } from '../manager/panelManager'
import TemplatePanelDirector from '../templates/TemplatePanelDirector'
import TemplatePanelDocente from '../templates/TemplatePanelDocente'
import TemplatePanelFamilia from '../templates/TemplatePanelFamilia'

/* Cada rol tiene su panel. */
export default function PagePanel() {
  useTitulo('Panel')
  const { rol } = useSesion().perfil
  return rol === 'docente' ? <PanelDocente /> : rol === 'director' ? <PanelDirector /> : <PanelFamilia />
}
function PanelFamilia() {
  const { perfil, alumno, hijos, elegirHijo } = useSesion()
  const { datos, error, recargar } = useCarga(() => panelManager.familia(perfil, alumno), [perfil.id, alumno?.id])
  return datos ? <TemplatePanelFamilia panel={datos} hijos={hijos} hijo={alumno?.id ?? ''} alElegirHijo={elegirHijo} /> : <TemplateCarga error={error} alReintentar={recargar} />
}
function PanelDocente() {
  const { perfil } = useSesion(), { datos, error, recargar } = useCarga(() => panelManager.docente(perfil), [perfil.id])
  return datos ? <TemplatePanelDocente panel={datos} /> : <TemplateCarga error={error} alReintentar={recargar} />
}
function PanelDirector() {
  const { perfil } = useSesion(), [seccion, setSeccion] = useState('')
  const { datos, error, recargar } = useCarga(() => panelManager.director(perfil, seccion), [perfil.id, seccion])
  return datos ? <TemplatePanelDirector panel={datos} alElegirSeccion={setSeccion} /> : <TemplateCarga error={error} alReintentar={recargar} />
}
