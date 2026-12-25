import type { Ayuda } from './service/ayudaService'

/* Una ayuda inventada para ver el template sin conexión. */
export const AYUDA: Ayuda = {
  pregunta: { texto: '¿Quién estudió las líneas de Nasca?', tipo: 'resolver', tema: null }, revisar: ['exploradores.pdf, sesión 20'], claves: ['estudió', 'líneas', 'Nasca'], preguntas: [],
  ejemplos: [{ pregunta: '¿Qué nombre completa la frase? «El biólogo _____ llegó al Perú en 1901.»', pide: 'un nombre', frase: 'El biólogo Augusto Weberbauer llegó al Perú en 1901.', origen: 'exploradores.pdf, sesión 20', respuesta: 'Augusto Weberbauer' }],
}
