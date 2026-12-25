import { useOutletContext } from 'react-router'

/* El marco cuenta los avisos sin leer. La página de avisos le pide contar otra vez cuando se lee uno. */
export interface ContextoMarco { contarAvisos: () => Promise<void> }
export const useAvisosNuevos = () => useOutletContext<ContextoMarco>().contarAvisos
