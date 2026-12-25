import { revisar, supabase } from '../api/supabase'

const cubo = () => supabase.storage.from('archivos')
export interface Lugar { material_id?: string; entrega_id?: string }

export const archivosApi = {
  subir: async (ruta: string, archivo: File, tipo: string) => revisar(await cubo().upload(ruta, archivo, { contentType: tipo })),
  registrar: async (fila: Lugar & { ruta: string; nombre: string; tamano: number; texto?: string }) => revisar(await supabase.from('archivos').insert(fila)),
  quitarRegistro: async (id: string) => revisar(await supabase.from('archivos').delete().eq('id', id)),
  borrar: async (rutas: string[]) => revisar(await cubo().remove(rutas)),
  enlace: async (ruta: string) => revisar<{ signedUrl: string }>(await cubo().createSignedUrl(ruta, 3600)).signedUrl,
  enlaceDescarga: async (ruta: string, nombre: string) => revisar<{ signedUrl: string }>(await cubo().createSignedUrl(ruta, 3600, { download: nombre })).signedUrl,
}
