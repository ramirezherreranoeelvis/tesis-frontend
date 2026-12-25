import { revisar, supabase } from '@/shared/api/supabase'
import type { Persona, TipoPeriodo } from '@/shared/tipos'

export const colegioApi = {
  docentes: async () => revisar<Persona[]>(await supabase.from('perfiles').select('id, nombre').eq('rol', 'docente').eq('estado', 'activo').order('nombre')),
  crearSeccion: async (anio: number, nombre: string) => revisar<{ id: string }>(await supabase.from('secciones').insert({ anio, nombre }).select('id').single()).id,
  quitarSeccion: async (id: string) => revisar(await supabase.from('secciones').delete().eq('id', id)),
  crearCurso: async (fila: { seccion_id: string; docente_id: string; nombre: string; periodo: TipoPeriodo }) => revisar(await supabase.from('cursos').insert(fila)),
  cambiarDocente: async (id: string, docente_id: string) => revisar(await supabase.from('cursos').update({ docente_id }).eq('id', id)),
  quitarCurso: async (id: string) => revisar(await supabase.from('cursos').delete().eq('id', id)),
  crearClase: async (fila: { curso_id: string; dia: number; inicio: string; fin: string }) => revisar(await supabase.from('horarios').insert(fila)),
  cambiarClase: async (id: string, curso_id: string) => revisar(await supabase.from('horarios').update({ curso_id }).eq('id', id)),
  quitarClase: async (id: string) => revisar(await supabase.from('horarios').delete().eq('id', id)),
  guardarCalendario: async (anio: number, inicios: string[]) => revisar(await supabase.rpc('crear_calendario', { p_anio: anio, p_inicios: inicios })),
}
