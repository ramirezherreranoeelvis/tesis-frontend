import type { EstadoCuenta, EstadoTarea, Nota, Rol, Tema, TemaMate, TipoPeriodo, TipoRecurso } from './tipos'

export const ROLES: Record<Rol, string> = { alumno: 'Alumno', docente: 'Docente', padre: 'Padre o madre', director: 'Director' }
export const ESCALA: Record<Nota, string> = { AD: 'Logro destacado', A: 'Logro esperado', B: 'En proceso', C: 'En inicio' }
export const NOTAS = Object.keys(ESCALA) as Nota[]
export const TEMAS_MATE: Record<TemaMate, string> = {
  partes: 'Partes de un todo', comparar: 'Comparar fracciones', suma: 'Sumar fracciones', cantidad: 'Fracción de una cantidad', ecuacion: 'Ecuaciones',
}
export const TEMAS: Record<Tema, string> = { ...TEMAS_MATE, lectura: 'Lectura' }
export const ETAPAS = ['Cómo usar la fórmula', 'Con la fórmula a la vista', 'Sin la fórmula', 'Resolver ejercicios']
export const ETAPAS_LECTURA = ['Leer por partes', 'Con el texto a la vista', 'Sin el texto', 'Responder las preguntas']
export const etapasDe = (tema: Tema) => tema === 'lectura' ? ETAPAS_LECTURA : ETAPAS
/* Los errores que el agente reconoce en cada tema. El docente elige con cuál se recomienda cada recurso. */
export const NECESIDADES: Record<TemaMate, string[]> = {
  partes: ['Contó las partes que sobran', 'Conteo de partes incorrecto'],
  comparar: ['Cree que valen lo mismo por tener el mismo número arriba', 'Cree que un denominador mayor hace mayor la fracción'],
  suma: ['Sumó también los números de abajo', 'Sumó sin igualar las partes', 'Suma de fracciones incorrecta'],
  cantidad: ['Repartió, pero tomó un solo grupo', 'Dio lo que queda, no lo que regala', 'Multiplicó sin repartir', 'Cálculo distinto del esperado'],
  ecuacion: ['Despejó el número suelto, pero no dividió', 'Repitió la operación en vez de usar la contraria', 'Ecuación mal resuelta'],
}
export const TIPOS_RECURSO: Record<TipoRecurso, string> = { lectura: 'Lectura con preguntas', explicacion: 'Explicación', ejemplo: 'Ejemplo resuelto', practica: 'Práctica' }
export const PERIODOS: Record<TipoPeriodo, { uno: string; varios: string; semanas: number }> = {
  mes: { uno: 'Mes', varios: 'meses', semanas: 4 },
  bimestre: { uno: 'Bimestre', varios: 'bimestres', semanas: 9 },
  trimestre: { uno: 'Trimestre', varios: 'trimestres', semanas: 12 },
}
type Tono = 'bien' | 'ojo' | 'mal' | ''
export const ESTADOS_TAREA: Record<EstadoTarea, [string, Tono]> = {
  entregada: ['Entregada', 'bien'], tarde: ['Entregada tarde', 'ojo'], atrasada: ['Atrasada', 'mal'], pendiente: ['Pendiente', ''],
}
export const ESTADOS_CUENTA: Record<EstadoCuenta, [string, Tono]> = {
  activo: ['Con acceso', 'bien'], pendiente: ['Por validar', 'ojo'], bloqueado: ['Sin acceso', 'mal'], rechazado: ['Rechazado', 'mal'],
}
export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
/* Bloques de clase del colegio. El recreo es el espacio entre el segundo y el tercero. */
export const BLOQUES = [['08:00', '09:30'], ['09:30', '10:15'], ['10:45', '12:15'], ['12:15', '13:00']] as const
export const SEMANAS = 36

/* Título de cada sesión mientras el docente no ponga otro: doce temas por curso, tres semanas cada uno. */
export const TEMARIO: Record<string, string[]> = {
  'Matemática': ['Números de seis cifras', 'Suma y resta', 'Multiplicación y división', 'Múltiplos y divisores', 'Partes de un todo', 'Comparar fracciones', 'Números decimales', 'Suma de fracciones', 'Fracción de una cantidad', 'Ecuaciones', 'Proporciones', 'Repaso del año'],
  'Comunicación': ['Textos narrativos', 'La descripción', 'Ideas principales', 'La noticia', 'El cuento', 'Conectores', 'La carta', 'El afiche', 'Textos expositivos', 'El resumen', 'El debate', 'Repaso del año'],
  'Ciencia y Tecnología': ['La célula', 'El cuerpo humano', 'La nutrición', 'Los ecosistemas', 'Cadenas alimenticias', 'La materia', 'Mezclas', 'La energía', 'La electricidad', 'El suelo', 'El universo', 'Repaso del año'],
  'Personal Social': ['La convivencia', 'Mis derechos', 'El Perú y sus regiones', 'Culturas antiguas', 'El Tahuantinsuyo', 'El Virreinato', 'La Independencia', 'La República', 'El presupuesto familiar', 'Prevención de riesgos', 'La democracia', 'Repaso del año'],
  'Inglés': ['Greetings', 'My family', 'At school', 'Daily routine', 'Food', 'Animals', 'Clothes', 'My house', 'The city', 'Hobbies', 'Holidays', 'Review'],
  'Arte y Cultura': ['Líneas y formas', 'Colores', 'Collage', 'Teatro', 'Música peruana', 'Danzas', 'Máscaras', 'Modelado', 'Mural', 'Retablo ayacuchano', 'Títeres', 'Exposición final'],
}

/* Con esto se arma el correo de cada usuario: usuario@dominio. */
export const DOMINIO = import.meta.env.VITE_DOMINIO_USUARIOS ?? ''
