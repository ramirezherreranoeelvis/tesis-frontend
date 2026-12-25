# Agente académico, web

Plataforma del colegio con cursos, tareas, notas, avisos y un agente que sigue reglas (no usa IA): practica Matemática y ayuda a leer textos de letras.
React 19, TypeScript, Vite y Supabase.

## Empezar

```bash
bun install
bun run demo
```

`bun run demo` abre la web con una base de datos de prueba en esta computadora, con personas inventadas. La terminal muestra las cuentas y la contraseña. Al cerrarla se borra todo.

## Conectar Supabase

1. En Supabase, abre SQL Editor y ejecuta una sola vez, en este orden, estos archivos de `supabase/migrations`: `20261224000000_inicio.sql`, `20261225000000_actualizacion.sql` y `20261225010000_documentos_y_preguntas.sql`.
2. En Authentication, Sign In / Providers, Email, apaga **Confirm email**.
3. Copia `.env.example` como `.env.local` y completa los tres datos. Usa solo la clave pública, nunca la secreta.
4. Ejecuta `bun run dev`, entra a **Solicitar acceso** y crea tu cuenta.
5. Conviértete en director desde SQL Editor. Es el único que se crea a mano:

```sql
update public.perfiles set rol = 'director', estado = 'activo' where usuario = 'tu-usuario';
```

Después el director valida a los demás en **Accesos** y arma las secciones, los cursos y el horario en **Colegio**.

### Datos de prueba

En SQL Editor, en este orden: `supabase/pruebas/datos-prueba.sql` y `supabase/pruebas/datos-prueba-lecturas.sql`. Antes de trabajar con alumnos reales, ejecuta `borrar-datos-prueba.sql`.

## El agente

| | Matemática (`tutor`) | Letras (`lectura`) |
| --- | --- | --- |
| Qué sabe | Cinco temas y los recursos que aprobó el docente | Solo la lectura que aprobó el docente |
| Cómo ayuda | Pista, dibujo, paso a paso y un recurso para ese error | Pista, parte de la lectura y frase exacta |
| Si no sabe | Le envía la duda al docente | Le envía la duda al docente |

El docente crea lecturas y recursos en **Recursos**. El agente propone preguntas con las fechas, nombres y datos del texto, y el docente las revisa antes de aprobar.
El sistema no califica: el docente marca la alternativa correcta, y las preguntas para escribir las lee y califica él.

- **Fuente de verdad:** los documentos (PDF, Word, PowerPoint o texto) de la sesión y de las anteriores del mismo curso. Se leen al subirlos. Fotos, escaneos y evaluaciones no se usan.
- **Practicar con el agente**, en cada sesión: preguntas que salen de esos documentos y, en Matemática, ejercicios de los temas que aparecen en ellos. Sin nota y sin guardar.
- **Ayuda en cada pregunta de una tarea:** si es de resolver, un ejemplo parecido; si es de investigar, cómo buscar en fuentes confiables. Nunca da la respuesta. Las evaluaciones no tienen ayuda.

Una lectura aprobada guarda su versión: si cambia, las tareas ya respondidas conservan la anterior.
El agente compara palabras: conoce sinónimos comunes («disculparse» y «pedir perdón»), pero no saca conclusiones que el texto no dice.

Las alertas de tareas por vencer salen cada hora si `pg_cron` está encendido en Supabase (Database, Extensions). Si no, salen cuando el alumno entra.

## Arquitectura

Cada carpeta de `src/` es una función de la plataforma: `authentication`, `panel`, `cursos`, `sesiones`, `tareas`, `tutor`, `lectura`, `ayuda`, `recursos`, `calificaciones`, `uso`, `horario`, `avisos`, `colegio`, `accesos`, `perfil` y `marco` (el menú).

| Parte | Qué hace | A quién llama |
| --- | --- | --- |
| `page` | Arma el cuerpo de los formularios y redirecciona. Nunca llama a un componente. | manager, template |
| `manager` | Ordena las llamadas. No tiene lógica. | api, service, localstorage |
| `api` | Llama a Supabase. | |
| `service` | Trata los datos. No llama a la api. | |
| `localstorage` | Guarda en el navegador. Nunca notas. | |
| `templates` | La vista. Trae datos de ejemplo para verla sin conexión. | components |
| `components` | Las piezas de la vista. | |

Lo que usan varias funciones va en `src/shared`. Una función no importa partes internas de otra.

Para revisar el diseño sin datos, abre `/plantillas` mientras programas: muestra todos los templates con sus datos de ejemplo.

## Comandos

| Comando | Para qué |
| --- | --- |
| `bun run dev` | Programar con tu Supabase |
| `bun run demo` | Probar con la base local |
| `bun run test` | Probar la base, los permisos, la web por dentro y el agente |
| `bun run informe` | Escribir `pruebas/informe` con el % de autonomía y de personalización |
| `bun run lint` | Buscar errores de estilo |
| `bun run build` | Crear la carpeta `dist` para publicar |

Al publicar, el hosting debe responder `index.html` en todas las rutas.
