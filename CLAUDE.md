# Sistema de Control de Asistencia (SCA)

Proyecto 2 de Ingeniería de Software III (INF-382), UMSA, gestión 2/2026. Autor: Jhos (Aruquipa Coca Jose Andres).
Defensa: **jueves 10 de diciembre de 2026, 4 pm**. Todo debe ser SIMPLE: hacer solo lo que pide el docente, nada extra.

## Reglas de trabajo
- Responde en español, con tuteo. Aplica siempre la skill `modo-ahorro` (respuestas mínimas).
- Antes de diseñar algo, revisa que coincida con el informe. El informe manda: no inventes requisitos, clases, tablas ni casos de uso que no estén ahí. Si el código obliga a cambiar algo del informe, avísame en una línea.
- Contexto completo (ya convertido a texto, no abras el .docx):
  - `docs/informe.md`: informe completo (requerimientos, fichas CU, matrices).
  - `docs/diagramas.md`: casos de uso, clases y E-R en texto.
  - Imágenes de diagramas: `../Informe del proyecto/Diagramas/*.png`. Material del docente: `../Material de Clase/*.pdf` (solo si hace falta, son pesados).
- Git: commits cortos en español. **Nunca** agregues `Co-Authored-By`, "Generated with Claude Code" ni ninguna mención a Claude o Anthropic en commits, PRs, issues o código. El único autor es Jhos. Pregunta antes de `git push`, de forzar algo o de borrar ramas.
- Nunca leas, muestres ni subas `.env` ni claves de Supabase.

## Qué evalúa el docente
| Peso | Qué | Qué tiene que existir |
|---|---|---|
| 40 % | Trazabilidad requerimientos → clases | Ya está en el informe. El código debe respetar los mismos nombres de clases, métodos y tablas. |
| 30 % | Software funcionando | RF1–RF4 usables en una demo. |
| 30 % | Pruebas | Caja negra (mínimo) + caja blanca con McCabe en 2 módulos. |

## Requerimientos
- **REQ-F01 Registrar estudiantes** (CU-01, Administrador): código/CI, nombres, apellidos, carrera, curso. Campos obligatorios y código único.
- **REQ-F02 Registrar asistencia** (CU-02, Docente): por sesión, estado Presente / Ausente / Tardanza / Licencia, fecha y hora automáticas. Prohibido duplicar estudiante + sesión.
- **REQ-F03 Consultar historial** (CU-03): por estudiante o curso, filtro por rango de fechas; muestra fecha y estado.
- **REQ-F04 Calcular porcentaje** (CU-04, extiende CU-03): (asistidas / total de sesiones registradas) × 100 y si cumple `porcentajeMinimo` del curso. Sin sesiones: mostrar mensaje, no calcular. Asistidas = Presente + Tardanza (igual que `totalAsistentes` del E-R).
- **REQ-NF01 Integridad** (CU-05 Validar datos): validar entradas, sin duplicados, PK/FK/UNIQUE/CHECK en la BD.
- **REQ-NF02 Disponibilidad** lunes a sábado 07:00–22:00 (99 %): se cubre desplegando el frontend (Vercel/Netlify) + Supabase en la nube.

## Stack y arquitectura
- Cliente-servidor en capas con MVC: **React + Vite** (vista), servicios en **TypeScript** (lógica), **Supabase / PostgreSQL** (datos, Auth y RLS por rol). Pruebas con **Vitest** + `@vitest/coverage-v8`. Opcional al final: PWA o Capacitor para celular.
- Estructura sugerida (simple):
  - `src/pages/` páginas: Estudiantes, Asistencia, Historial, Porcentaje, Login.
  - `src/services/` acceso a Supabase (un archivo por tabla).
  - `src/logic/controlAsistencia.ts` clase/funciones **puras** de `ControlAsistencia` (sin llamadas a Supabase, para poder probarlas).
  - `src/models/` tipos: Usuario, Estudiante, Curso, SesionClase, Asistencia.
  - `supabase/schema.sql` tablas: usuario (rol), estudiante, curso, sesion_clase, inscripcion, asistencia. Ver `docs/diagramas.md`.
  - `tests/` pruebas Vitest.
- Variables: `.env` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`; `.env` va en `.gitignore`, deja un `.env.example`.

## Módulos McCabe (obligatorios)
`registrarAsistencia()` y `calcularPorcentaje()` de `ControlAsistencia`, en `src/logic/controlAsistencia.ts`. Después se pasan a mano a **diagrama de flujo**, **grafo de flujo** y **prueba de caminos básicos**, como en el material del docente (`../Material de Clase/Prueba de Caja Blanca.pdf`: `while` + `if/else`, nodos numerados). Por eso:
- Lógica de algoritmo clásico, fácil de dibujar: variables y `if / else if / else` (sin bucles en estos dos módulos). **Una sola condición por `if`/`while`** (sin `&&`, `||`, ternarios ni `switch`).
- Prohibido dentro de estos dos módulos: `.map`, `.filter`, `.some`, `.reduce`, `forEach`, `try/catch`, `?.`, `??`, `async/await` y llamadas a Supabase. El acceso a la BD va en `src/services/` y les pasa los datos ya cargados.
- Un solo `return` al final, con una variable `resultado`.
- Comenta cada decisión como `// D1`, `// D2`… para ubicar los nodos predicado.
- Respeta estos algoritmos tal cual (solo traducir a TypeScript). Si hay que cambiar un `if`, avísame antes, porque cambia V(G), el grafo y los caminos.

### registrarAsistencia(estudiante, sesion, estado, idsYaRegistrados) → V(G) = 5
```
ESTADOS = ["Presente", "Ausente", "Tardanza", "Licencia"]
si estudiante == null                              // D1
    resultado = error "Estudiante no válido"
sino si sesion == null                             // D2
    resultado = error "Sesión no válida"
sino si ESTADOS.indexOf(estado) == -1              // D3
    resultado = error "Estado no válido"
sino si idsYaRegistrados.indexOf(estudiante.id) != -1   // D4
    resultado = error "La asistencia ya fue registrada en esta sesión"
sino
    resultado = ok { estudianteId, sesionId, estado, fechaHora = ahora }
retornar resultado
```
4 decisiones → V(G) = 4 + 1 = 5 → 5 caminos: estudiante nulo, sesión nula, estado inválido, duplicado, registro correcto.

### calcularPorcentaje(asistidas, totalSesiones, porcentajeMinimo) → V(G) = 4
Recibe los conteos ya hechos (el servicio cuenta Presente + Tardanza como asistidas). Sin bucle, para que los 4 caminos sean todos ejecutables.
```
si totalSesiones == 0                              // D1
    resultado = { porcentaje: 0, cumple: falso, mensaje: "No hay sesiones registradas" }
sino si asistidas > totalSesiones                  // D2
    resultado = { porcentaje: 0, cumple: falso, mensaje: "Datos inconsistentes" }
sino
    porcentaje = redondear(asistidas * 100 / totalSesiones, 2)
    si porcentaje >= porcentajeMinimo               // D3
        resultado = { porcentaje, cumple: verdadero, mensaje: "Cumple el mínimo" }
    sino
        resultado = { porcentaje, cumple: falso, mensaje: "No cumple el mínimo" }
retornar resultado
```
3 decisiones → V(G) = 3 + 1 = 4 → 4 caminos: sin sesiones, datos inconsistentes, cumple, no cumple.
`cumpleMinimo(e, c)` solo devuelve `calcularPorcentaje(...).cumple`. El conteo de asistidas va en `src/services/` (fuera del módulo McCabe).

## Pruebas (lo que pide el docente)
- **Caja negra** CP-01..CP-05 (uno por requerimiento, como en la matriz completa: CP-01 REQ-F01, CP-02 REQ-F02, CP-03 REQ-F03, CP-04 REQ-F04, CP-05 REQ-NF01). Cada CP: ID, objetivo, precondiciones, entradas exactas, pasos, resultado esperado vs obtenido. Usar clases de equivalencia (válidas/inválidas) y valores límite (A-1, A, A+1, B-1, B, B+1), por ejemplo porcentaje 0 %, 100 %, mínimo-1, mínimo, mínimo+1.
- **Caja blanca** para los 2 módulos: código, grafo de flujo (nodos, aristas, nodos predicado, regiones), V(G) por los 3 métodos (regiones, E − N + 2 y D + 1) que deben coincidir, interpretación (1–10 simple), caminos independientes y un test Vitest por camino (100 % de ramas). Generar reporte de cobertura.
- La sección de pruebas del informe aún falta; cuando la pida, entrégala en Markdown para pegarla en Word.

## Comandos
- `npm run dev` · `npm run build` · `npx vitest run` · `npx vitest run --coverage`
