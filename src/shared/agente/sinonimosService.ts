import { sinTildes } from '../lib/texto'

/* Palabras distintas que dicen lo mismo. Solo sirven para encontrar la frase: el agente siempre muestra la que está en la lectura.
   Para agregar un sinónimo, escríbelo en su grupo, sin tildes. «burl*» vale por burla, burlarse, burlaron...
   No pongas palabras que solo se parecen: «perdonar» no es «pedir perdón». */
const GRUPOS = [
  'disculp*', 'burl*',
  'empez* empiez* comenz* comienz* inici*', 'termin* acab* finaliz* conclu*', 'lleg* arribo arribaron arribar', 'regres* volv* vuelv* retorn*',
  'murio murieron muere mueren muerto muerta muerte morir fallec*', 'vivia vivian vive viven vivio vivir vivieron habita habitan habitaba habitaban habito habitaron habitar',
  'gano ganaron ganar gana ganan vencio vencieron vencer vence derroto derrotaron derrotar triunf*', 'luch* pele* combat* batalla batallas', 'proclam* declar*', 'celebr* festej*',
  'construy* construi* edifico edificaron edificar', 'obtuv* obten* consig* consegu* logr*', 'envio enviaron enviar enviaba mando mandaron mandar mandaba', 'encontr* encuentr* hall*',
  'escond* ocult*', 'escap* huy* huir huia huian fugo fugaron fugarse', 'atrap* captur*', 'robo robaron robar robaba hurt*', 'regalo regalaron regalar obsequi*', 'quem* incendi*',
  'ayud* apoy* colabor* auxili*', 'querer queria querian quiere quieren quiso quisieron dese* anhel*', 'habl* convers* dialog* platic*', 'respond* contest*', 'narr* relat*', 'mirar miro miraba miraron mira observ*', 'trabaj* labor*',
  'content* feliz felices felicidad alegr*', 'triste tristes tristeza apenad* afligid*', 'miedo temor asust*', 'enoj* enfad* molest* furios*', 'valiente* valeros* valor', 'rapid* veloz veloces velozmente velocidad',
  'hermos* bonit* bell* lind*', 'antigu* viej*',
  'causa causas motivo motivos razon razones', 'maestr* profesor* docente*', 'alumn* estudiante*', 'barco* nave naves navio* embarcacion*', 'casa casas hogar hogares vivienda*', 'aliment* comida*', 'pueblo pueblos aldea*', 'rey reyes monarca*', 'nino nina ninos ninas muchach*',
].map(g => new RegExp(`^(?:${g.replaceAll('*', '\\w*').replaceAll(' ', '|')})$`))

/* Varias palabras que valen por una. */
const FRASES: [RegExp, string][] = [
  [/\b(pid|ped)\w+ (perdon|disculpas?)\b/g, 'disculparse'], [/\bse (rio|reia|rieron|reian|rie|rien) de\b/g, 'se burlaba de'],
  [/\b(perdio|perdieron) la vida\b/g, 'murio'], [/\b(dio|dieron) inicio\b/g, 'inicio'], [/\b(tuvo|tenia|tuvieron|tenian) miedo\b/g, 'miedo'],
]
export const unirFrases = (texto: string) => FRASES.reduce((t, [r, por]) => t.replace(r, por), sinTildes(texto))
export const sonSinonimos = (a: string, b: string) => GRUPOS.some(g => g.test(a) && g.test(b))
