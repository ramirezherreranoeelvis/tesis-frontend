import { createContext, useContext } from 'react'

/* Muestra un mensaje corto al pie de la pantalla. Con mal en true, lo pinta como error. */
export type Avisar = (texto: string, mal?: boolean) => void
export const TostadaContext = createContext<Avisar>(() => {})
export const useAvisar = () => useContext(TostadaContext)
