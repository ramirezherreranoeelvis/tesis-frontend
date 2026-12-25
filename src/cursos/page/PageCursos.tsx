import { useState } from 'react'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { cursosManager } from '../manager/cursosManager'
import TemplateCursos from '../templates/TemplateCursos'

export default function PageCursos() {
  useTitulo('Cursos')
  const { perfil, alumno, hijos, elegirHijo } = useSesion(), [anio, setAnio] = useState<number | null>(null)
  const { datos, error, recargar } = useCarga(() => cursosManager.lista(perfil.rol, alumno, anio), [perfil.rol, alumno?.id, anio])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  return <TemplateCursos lista={datos} hijos={hijos} hijo={alumno?.id ?? ''} alElegirAnio={setAnio} alElegirHijo={elegirHijo} />
}
