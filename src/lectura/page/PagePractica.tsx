import { useState } from 'react'
import { useParams } from 'react-router'
import { useCarga } from '@/shared/hooks/useCarga'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { practicaManager } from '../manager/practicaManager'
import type { EstadoPractica } from '../service/practicaService'
import TemplatePractica from '../templates/TemplatePractica'

export default function PagePractica() {
  const { cursoId = '', semana = '' } = useParams(), { datos, error, recargar } = useCarga(() => practicaManager.abrir(cursoId, Number(semana) || 0), [cursoId, semana])
  const [propio, setPropio] = useState<{ inicio: EstadoPractica; estado: EstadoPractica } | null>(null)
  useTitulo('Practicar con el agente')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.curso) return <TemplateNoEncontrado />
  const { inicio } = datos, estado = propio && propio.inicio === inicio ? propio.estado : inicio, sesion = `/curso/${cursoId}/sesion/${semana}`
  return <TemplatePractica curso={datos.curso} semana={Number(semana)} sesion={sesion} documentos={datos.documentos} temas={datos.temas} estado={estado} alActuar={a => { if (inicio && estado) setPropio({ inicio, estado: practicaManager.avanzar(estado, a) }) }} />
}
