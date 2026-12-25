import type { TextoFuente } from './service/lecturaTipos'
import { avanzar, iniciar } from './service/lecturaService'
import { iniciarPractica } from './service/practicaService'
import { partesDe } from '@/shared/lib/lecturas'

/* Una lectura inventada para ver el template sin conexión. */
const contenido = `Los chasquis eran los mensajeros del Tahuantinsuyo. Corrían por el Qhapaq Ñan, la gran red de caminos incas. Cada chasqui corría un tramo corto y le pasaba el mensaje al siguiente.
En el camino había pequeñas casas llamadas chasquiwasi. Ahí descansaban y esperaban al otro mensajero. Antes de llegar, el chasqui tocaba el pututo, una trompeta hecha con una concha marina.
Llevaban noticias, encargos y quipus. Los quipus eran cuerdas de colores con nudos que servían para guardar cuentas.`
export const TEXTO: TextoFuente = { id: 'r1', version: 1, titulo: 'Los chasquis', fuente: 'Ficha preparada por la docente', competencia: 'Construye interpretaciones históricas', contenido, preguntas: [
  { enunciado: '¿Qué hacía el chasqui antes de llegar a la casa del camino?', opciones: ['Tocaba el pututo', 'Encendía una fogata', 'Gritaba su nombre'], correcta: 0, cita: 'Antes de llegar, el chasqui tocaba el pututo, una trompeta hecha con una concha marina.', pista: 'Era un instrumento que se escuchaba de lejos.', uso: 'practicar' },
  { enunciado: '¿Para qué servían los quipus?', opciones: ['Para guardar cuentas', 'Para correr más rápido', 'Para adornar las casas'], correcta: 0, cita: 'Los quipus eran cuerdas de colores con nudos que servían para guardar cuentas.', pista: 'Mira la última parte de la lectura.', uso: 'evaluar' },
  { enunciado: '¿Por dónde corrían los chasquis?', opciones: ['Por el Qhapaq Ñan', 'Por el río Rímac', 'Por la costa del mar'], correcta: 0, cita: 'Corrían por el Qhapaq Ñan, la gran red de caminos incas.', pista: '', uso: 'evaluar' },
  { enunciado: '¿Te gustaría haber sido un chasqui? Explica por qué.', opciones: [], correcta: 0, cita: '', pista: '', uso: 'evaluar', abierta: true },
] }
export const ESTADO = avanzar(iniciar(TEXTO, ['hecho', '', '', '']).estado, { tipo: 'preguntar', texto: '¿qué es el pututo?' }).estado
export const PRACTICA = iniciarPractica([{ titulo: 'ficha-chasquis.pdf', semana: 30, contenido, partes: partesDe(contenido), practica: true }])
