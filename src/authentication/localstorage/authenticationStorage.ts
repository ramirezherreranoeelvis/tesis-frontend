/* Supabase guarda la sesión por su cuenta. Aquí solo se recuerda qué hijo estaba mirando el padre. */
const HIJO = 'agente:hijo'

export const authenticationStorage = {
  hijo: () => localStorage.getItem(HIJO),
  guardarHijo: (id: string) => localStorage.setItem(HIJO, id),
  limpiar: () => localStorage.removeItem(HIJO),
}
