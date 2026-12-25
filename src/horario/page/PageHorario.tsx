import { useState } from 'react'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { diaSemana, hoy } from '@/shared/lib/fechas'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { horarioManager } from '../manager/horarioManager'
import TemplateHorario from '../templates/TemplateHorario'

export default function PageHorario() {
  useTitulo('Horario')
  const { perfil, alumno, hijos, elegirHijo } = useSesion(), [seccion, setSeccion] = useState('')
  const { datos, error, recargar } = useCarga(() => horarioManager.obtener(perfil.rol, alumno, seccion), [perfil.rol, alumno?.id, seccion])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  return <TemplateHorario rol={perfil.rol} {...datos} diaHoy={diaSemana(hoy())} hijos={hijos} hijo={alumno?.id ?? ''} alElegirSeccion={setSeccion} alElegirHijo={elegirHijo} />
}
