# Pruebas del Sistema de Control de Asistencia (SCA)

Las pruebas se automatizaron con **Vitest** (`tests/cajaNegra.test.ts` y `tests/cajaBlanca.test.ts`) y la cobertura se midió con `@vitest/coverage-v8`. Las restricciones de la base de datos (REQ-NF01) se verificaron directamente en Supabase / PostgreSQL.

Comandos: `npx vitest run` (ejecutar pruebas) · `npx vitest run --coverage` (reporte de cobertura).

**Resultado general:** 54 pruebas ejecutadas, 54 correctas, 0 fallidas.

---

# 1. Pruebas de caja negra

Se prueban las funciones según sus entradas y salidas, sin mirar el código interno. Se usaron dos técnicas:

- **Clases de equivalencia (CE):** se divide el dominio de cada entrada en grupos válidos e inválidos y se toma un valor representativo de cada grupo.
- **Análisis de valores límite (VL):** se prueban los bordes de cada rango (A-1, A, A+1, B-1, B, B+1), donde suelen aparecer los errores.

## 1.1 Clases de equivalencia

| Requerimiento | Entrada | Clases válidas | Clases inválidas |
|---|---|---|---|
| REQ-F01 | Código/CI | 3 a 15 caracteres (letras, números, guion) y no registrado | Vacío; menos de 3 o más de 15 caracteres; símbolos (#, @); código ya existente |
| REQ-F01 | Nombres, apellidos, carrera | Letras y espacios (incluye tildes y ñ), 2 a 80 caracteres | Vacío o solo espacios; con números o símbolos; 1 carácter |
| REQ-F01 | Curso | Un curso seleccionado | Ningún curso |
| REQ-F02 | Estado | Presente, Ausente, Tardanza, Licencia | Cualquier otro texto ("Falta", "", "presente") |
| REQ-F02 | Estudiante + sesión | Combinación no registrada | Combinación ya registrada; sesión no seleccionada |
| REQ-F03 | Rango de fechas | desde ≤ hasta; una sola fecha; sin fechas | desde > hasta |
| REQ-F04 | Asistidas / total | 0 ≤ asistidas ≤ total, total > 0 | total = 0; asistidas > total |
| REQ-NF01 | Datos en la BD | Cumplen PK, FK, UNIQUE y CHECK | Código duplicado, estado fuera de lista, asistencia duplicada, FK inexistente, porcentaje fuera de 0–100 |

## 1.2 Valores límite

| Entrada | Rango | A-1 | A | A+1 | B-1 | B | B+1 |
|---|---|---|---|---|---|---|---|
| Longitud del código/CI | 3 – 15 | 2 ✗ | 3 ✓ | 4 ✓ | 14 ✓ | 15 ✓ | 16 ✗ |
| Porcentaje de asistencia (mínimo 80 %) | 0 – 100 | – | 0 % no cumple | – | 79 % no cumple | 80 % cumple | 81 % cumple |
| Porcentaje máximo | 0 – 100 | – | – | – | 99 % | 100 % cumple | 101 % inconsistente |
| `porcentaje_minimo` del curso (BD) | 0 – 100 | -1 ✗ | 0 ✓ | – | – | 100 ✓ | 101 ✗ |
| Rango de fechas (hasta respecto a desde) | hasta ≥ desde | desde − 1 día ✗ | desde ✓ | desde + 1 día ✓ | – | – | – |

## 1.3 Casos de prueba

### CP-01 – Registrar estudiante (REQ-F01, CU-01)

| Campo | Detalle |
|---|---|
| **ID** | CP-01 |
| **Objetivo** | Verificar que el Administrador registre estudiantes solo con datos completos y código único. |
| **Precondiciones** | Sesión iniciada como Administrador. Existen los estudiantes 1001 a 1005 y el curso INF-382. |
| **Función probada** | `validarDatos()` (Estudiante) y `registrarEstudiante()` |
| **Pasos** | 1. Abrir "Estudiantes". 2. Llenar código, nombres, apellidos, carrera y curso. 3. Presionar "Registrar". |

| # | Técnica | Entradas | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|
| 1 | CE válida | 1006, Fernando, Mamani Cruz, Informática, INF-382 | Se registra el estudiante | Sin errores; registrado | ✔ Correcto |
| 2 | CE inválida | Nombres vacío | "Todos los campos son obligatorios" | Igual al esperado | ✔ Correcto |
| 3 | CE inválida | Carrera "   " (solo espacios) | "Todos los campos son obligatorios" | Igual al esperado | ✔ Correcto |
| 4 | CE inválida | Código 1001 en INF-382 (ya inscrito en esa materia) | "El estudiante ya está inscrito en esta materia" | Igual al esperado | ✔ Correcto |
| 5 | CE inválida | Sin curso | "Debe seleccionar un curso" | Igual al esperado | ✔ Correcto |
| 6 | VL A-1 | Código "12" (2 caracteres) | Rechazado | Rechazado | ✔ Correcto |
| 7 | VL A | Código "123" (3) | Aceptado | Aceptado | ✔ Correcto |
| 8 | VL A+1 | Código "1234" (4) | Aceptado | Aceptado | ✔ Correcto |
| 9 | VL B-1 | Código de 14 caracteres | Aceptado | Aceptado | ✔ Correcto |
| 10 | VL B | Código de 15 caracteres | Aceptado | Aceptado | ✔ Correcto |
| 11 | VL B+1 | Código de 16 caracteres | Rechazado | Rechazado | ✔ Correcto |

### CP-02 – Registrar asistencia (REQ-F02, CU-02)

| Campo | Detalle |
|---|---|
| **ID** | CP-02 |
| **Objetivo** | Verificar que el Docente registre la asistencia por sesión con un estado válido, fecha y hora automáticas y sin duplicados. |
| **Precondiciones** | Sesión iniciada como Docente. Curso INF-382 con sesiones y estudiantes inscritos. |
| **Función probada** | `ControlAsistencia.registrarAsistencia()` |
| **Pasos** | 1. Abrir "Asistencia". 2. Elegir curso y sesión. 3. Marcar el estado de cada estudiante. 4. Presionar "Guardar asistencia". |

| # | Técnica | Entradas | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|
| 1 | CE válida | Estudiante 1001, sesión 1, "Presente" | Registro correcto | ok = true | ✔ Correcto |
| 2 | CE válida | "Ausente" | Registro correcto | ok = true | ✔ Correcto |
| 3 | CE válida | "Tardanza" | Registro correcto | ok = true | ✔ Correcto |
| 4 | CE válida | "Licencia" | Registro correcto | ok = true | ✔ Correcto |
| 5 | CE válida | Registro sin ingresar fecha | fechaHora = fecha y hora actuales | fechaHora asignada automáticamente | ✔ Correcto |
| 6 | CE inválida | "Falta" | "Estado no válido" | Igual al esperado | ✔ Correcto |
| 7 | CE inválida | "" (vacío) | "Estado no válido" | Igual al esperado | ✔ Correcto |
| 8 | CE inválida | "presente" (minúscula) | "Estado no válido" | Igual al esperado | ✔ Correcto |
| 9 | CE inválida | Estudiante 1001 ya registrado en la sesión | "La asistencia ya fue registrada en esta sesión" | Igual al esperado | ✔ Correcto |
| 10 | CE inválida | Sin sesión | "Sesión no válida" | Igual al esperado | ✔ Correcto |

### CP-03 – Consultar historial (REQ-F03, CU-03)

| Campo | Detalle |
|---|---|
| **ID** | CP-03 |
| **Objetivo** | Verificar la consulta del historial por estudiante o curso con filtro de fechas, mostrando fecha y estado. |
| **Precondiciones** | Sesión iniciada (Administrador o Docente). Hay asistencias registradas en el curso INF-382. |
| **Función probada** | `validarRango()` y `consultarHistorial()` |
| **Pasos** | 1. Abrir "Historial". 2. Elegir "Estudiante" o "Curso" y seleccionarlo. 3. Ingresar desde / hasta. 4. Presionar "Consultar". |

| # | Técnica | Entradas | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|
| 1 | CE válida | desde 16/11/2026, hasta 30/11/2026 | Lista con fecha y estado de ese rango | Rango aceptado | ✔ Correcto |
| 2 | CE válida | Sin fechas | Todo el historial | Rango aceptado | ✔ Correcto |
| 3 | CE válida | Solo desde 23/11/2026 | Asistencias desde esa fecha | Rango aceptado | ✔ Correcto |
| 4 | VL A-1 | desde 23/11, hasta 22/11 | "La fecha desde no puede ser mayor que hasta" | Igual al esperado | ✔ Correcto |
| 5 | VL A | desde 23/11, hasta 23/11 | Asistencias de un solo día | Rango aceptado | ✔ Correcto |
| 6 | VL A+1 | desde 23/11, hasta 24/11 | Asistencias de esos días | Rango aceptado | ✔ Correcto |

### CP-04 – Calcular porcentaje de asistencia (REQ-F04, CU-04)

| Campo | Detalle |
|---|---|
| **ID** | CP-04 |
| **Objetivo** | Verificar el cálculo (asistidas / total de sesiones) × 100 y la comparación con el porcentaje mínimo del curso. |
| **Precondiciones** | Curso con porcentaje mínimo de 80 %. Asistidas = Presente + Tardanza. |
| **Función probada** | `ControlAsistencia.calcularPorcentaje()` y `cumpleMinimo()` |
| **Pasos** | 1. Abrir "Porcentaje". 2. Elegir el curso. 3. Revisar porcentaje y resultado de cada estudiante. |

| # | Técnica | Entradas (asistidas, total, mínimo) | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|
| 1 | VL inferior | 0, 100, 80 | 0 % – No cumple | 0 % – No cumple | ✔ Correcto |
| 2 | VL mínimo-1 | 79, 100, 80 | 79 % – No cumple | 79 % – No cumple | ✔ Correcto |
| 3 | VL mínimo | 80, 100, 80 | 80 % – Cumple | 80 % – Cumple | ✔ Correcto |
| 4 | VL mínimo+1 | 81, 100, 80 | 81 % – Cumple | 81 % – Cumple | ✔ Correcto |
| 5 | VL superior | 100, 100, 80 | 100 % – Cumple | 100 % – Cumple | ✔ Correcto |
| 6 | CE válida (redondeo) | 2, 3, 80 | 66.67 % – No cumple | 66.67 % – No cumple | ✔ Correcto |
| 7 | CE inválida | 0, 0, 80 | "No hay sesiones registradas" (no calcula) | Igual al esperado | ✔ Correcto |
| 8 | CE inválida (B+1) | 101, 100, 80 | "Datos inconsistentes" | Igual al esperado | ✔ Correcto |
| 9 | CE válida | `cumpleMinimo(80,100,80)` y `(79,100,80)` | true / false | true / false | ✔ Correcto |

### CP-05 – Validar datos e integridad (REQ-NF01, CU-05)

| Campo | Detalle |
|---|---|
| **ID** | CP-05 |
| **Objetivo** | Verificar que el sistema valide formatos y que la base de datos rechace datos duplicados o inválidos (PK, FK, UNIQUE, CHECK). |
| **Precondiciones** | Esquema `supabase/schema.sql` aplicado y datos de prueba cargados. |
| **Función probada** | `validarDatos()`, `esValida()` y restricciones de PostgreSQL |
| **Pasos** | 1. Ingresar datos con formato incorrecto en el formulario. 2. Intentar insertar en la BD registros que violen las restricciones. |

| # | Nivel | Entradas | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|
| 1 | Aplicación | Nombres "Ana2" | "Nombres solo admite letras y espacios" | Igual al esperado | ✔ Correcto |
| 2 | Aplicación | Apellidos "Quispe@" | "Apellidos solo admite letras y espacios" | Igual al esperado | ✔ Correcto |
| 3 | Aplicación | Carrera "I" (1 carácter) | "Carrera solo admite letras y espacios (2 a 80)" | Igual al esperado | ✔ Correcto |
| 4 | Aplicación | Código "10#6" | Mensaje de formato de código | Igual al esperado | ✔ Correcto |
| 5 | Aplicación | Nombres "José Ñandú" | Aceptado | Aceptado | ✔ Correcto |
| 6 | Aplicación | `esValida`: Presente / Licencia / Falta | true / true / false | true / true / false | ✔ Correcto |
| 7 | BD – UNIQUE | Estudiante con código 1001 | Rechazo | `violates unique constraint "estudiante_codigo_key"` | ✔ Correcto |
| 8 | BD – CHECK | Estudiante con nombres vacío | Rechazo | `violates check constraint "estudiante_nombres_check"` | ✔ Correcto |
| 9 | BD – CHECK | Asistencia con estado "Falta" | Rechazo | `violates check constraint "asistencia_estado_check"` | ✔ Correcto |
| 10 | BD – UNIQUE | Misma asistencia (estudiante, sesión) dos veces | Rechazo | `violates unique constraint "asistencia_estudiante_id_sesion_id_key"` | ✔ Correcto |
| 11 | BD – FK | Asistencia de estudiante inexistente (99999) | Rechazo | `violates foreign key constraint "asistencia_estudiante_id_fkey"` | ✔ Correcto |
| 12 | BD – CHECK (VL) | Curso con porcentaje mínimo -1 / 100 / 101 | Rechazo / Acepta / Rechazo | Rechazo / Acepta / Rechazo (`curso_porcentaje_minimo_check`) | ✔ Correcto |

> Las pruebas de BD se ejecutaron dentro de una transacción que se revierte al final, por lo que no dejan datos en la base.

---

# 2. Pruebas de caja blanca (McCabe)

Se analizan los dos módulos de `ControlAsistencia` (`src/logic/controlAsistencia.ts`). Para cada uno se construye el grafo de flujo, se calcula la complejidad ciclomática V(G) por tres métodos, se obtienen los caminos independientes y se diseña un caso de prueba por camino.

Fórmulas:
- **V(G) = R** (número de regiones del grafo, incluida la externa)
- **V(G) = E − N + 2** (E = aristas, N = nodos)
- **V(G) = P + 1** (P = nodos predicado)

Interpretación (escala de McCabe): 1–10 programa simple, poco riesgo · 11–20 moderado · 21–50 complejo, alto riesgo · más de 50 no se puede probar.

## 2.1 Módulo 1: `registrarAsistencia()`

### Código con nodos numerados

```
     registrarAsistencia(estudiante, sesion, estado, idsYaRegistrados)
(1)    si estudiante == null                                    // D1
(2)        resultado = error "Estudiante no válido"
(3)    sino si sesion == null                                   // D2
(4)        resultado = error "Sesión no válida"
(5)    sino si ESTADOS.indexOf(estado) == -1                    // D3
(6)        resultado = error "Estado no válido"
(7)    sino si idsYaRegistrados.indexOf(estudiante.id) != -1    // D4
(8)        resultado = error "La asistencia ya fue registrada en esta sesión"
       sino
(9)        resultado = ok { estudianteId, sesionId, estado, fechaHora = ahora }
(10)   retornar resultado
```

### Diagrama de flujo

```
            ( Inicio )
                |
        /  estudiante == null? \ ---Sí---> [ Error: Estudiante no válido ] ------------+
                | No                                                                    |
        /   sesion == null?    \ ---Sí---> [ Error: Sesión no válida ] ----------------+
                | No                                                                    |
        /  estado válido? (no) \ ---Sí---> [ Error: Estado no válido ] ----------------+
                | No                                                                    |
        /  ya registrado?      \ ---Sí---> [ Error: Asistencia ya registrada ] --------+
                | No                                                                    |
   [ resultado = ok, fechaHora = ahora ]                                                |
                |                                                                       |
                +<----------------------------------------------------------------------+
                |
        [ retornar resultado ]
                |
             ( Fin )
```

### Grafo de flujo

```
            (1)
           /   \
         (2)   (3)
          |   /   \
          | (4)   (5)
          |  |   /   \
          |  | (6)   (7)
          |  |  |   /   \
          |  |  | (8)   (9)
          |  |  |  |     |
           \ |  |  |    /
            \|  |  |   /
              (10)
```

| Elemento | Detalle |
|---|---|
| Nodos (N) | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 → **N = 10** |
| Aristas (E) | 1-2, 1-3, 2-10, 3-4, 3-5, 4-10, 5-6, 5-7, 6-10, 7-8, 7-9, 8-10, 9-10 → **E = 13** |
| Nodos predicado (P) | 1 (D1), 3 (D2), 5 (D3), 7 (D4) → **P = 4** |
| Regiones (R) | R1 (1-2-10-4-3), R2 (3-4-10-6-5), R3 (5-6-10-8-7), R4 (7-8-10-9), R5 región externa → **R = 5** |

### Complejidad ciclomática

| Método | Cálculo | V(G) |
|---|---|---|
| Regiones | R = 5 | **5** |
| Aristas y nodos | E − N + 2 = 13 − 10 + 2 | **5** |
| Nodos predicado | P + 1 = 4 + 1 | **5** |

Los tres métodos coinciden: **V(G) = 5**. Según la escala de McCabe (1–10) el módulo es **simple y de bajo riesgo**. Se necesitan como mínimo 5 casos de prueba para recorrer todos los caminos.

### Caminos independientes y casos de prueba

| Camino | Recorrido | Entradas | Resultado esperado | Test Vitest | Estado |
|---|---|---|---|---|---|
| C1 | 1 → 2 → 10 | estudiante = null, sesión 10, "Presente", [] | "Estudiante no válido" | Camino 1: estudiante nulo | ✔ Correcto |
| C2 | 1 → 3 → 4 → 10 | estudiante 1, sesión = null, "Presente", [] | "Sesión no válida" | Camino 2: sesión nula | ✔ Correcto |
| C3 | 1 → 3 → 5 → 6 → 10 | estudiante 1, sesión 10, "Falta", [] | "Estado no válido" | Camino 3: estado inválido | ✔ Correcto |
| C4 | 1 → 3 → 5 → 7 → 8 → 10 | estudiante 1, sesión 10, "Presente", [1] | "La asistencia ya fue registrada en esta sesión" | Camino 4: asistencia duplicada | ✔ Correcto |
| C5 | 1 → 3 → 5 → 7 → 9 → 10 | estudiante 1, sesión 10, "Tardanza", [2, 3] | ok, estado Tardanza, fechaHora asignada | Camino 5: registro correcto | ✔ Correcto |

## 2.2 Módulo 2: `calcularPorcentaje()`

### Código con nodos numerados

```
     calcularPorcentaje(asistidas, totalSesiones, porcentajeMinimo)
(1)    si totalSesiones == 0                                    // D1
(2)        resultado = { 0, falso, "No hay sesiones registradas" }
(3)    sino si asistidas > totalSesiones                        // D2
(4)        resultado = { 0, falso, "Datos inconsistentes" }
       sino
(5)        porcentaje = redondear(asistidas * 100 / totalSesiones, 2)
(5)        si porcentaje >= porcentajeMinimo                    // D3
(6)            resultado = { porcentaje, verdadero, "Cumple el mínimo" }
           sino
(7)            resultado = { porcentaje, falso, "No cumple el mínimo" }
(8)    retornar resultado
```

> El cálculo del porcentaje y la condición D3 forman un solo nodo (5), porque una secuencia de instrucciones seguida de una decisión se representa con un único nodo en el grafo de flujo.

### Diagrama de flujo

```
              ( Inicio )
                  |
        /  totalSesiones == 0? \ ---Sí---> [ No hay sesiones registradas ] --------+
                  | No                                                              |
        / asistidas > total?   \ ---Sí---> [ Datos inconsistentes ] ---------------+
                  | No                                                              |
   [ porcentaje = redondear(asistidas*100/total, 2) ]                               |
                  |                                                                 |
        / porcentaje >= mínimo? \ ---Sí---> [ Cumple el mínimo ] ------------------+
                  | No                                                              |
        [ No cumple el mínimo ]                                                     |
                  |                                                                 |
                  +<----------------------------------------------------------------+
                  |
          [ retornar resultado ]
                  |
               ( Fin )
```

### Grafo de flujo

```
          (1)
         /   \
       (2)   (3)
        |   /   \
        | (4)   (5)
        |  |   /   \
        |  | (6)   (7)
        |  |  |    /
         \ |  |   /
           (8)
```

| Elemento | Detalle |
|---|---|
| Nodos (N) | 1, 2, 3, 4, 5, 6, 7, 8 → **N = 8** |
| Aristas (E) | 1-2, 1-3, 2-8, 3-4, 3-5, 4-8, 5-6, 5-7, 6-8, 7-8 → **E = 10** |
| Nodos predicado (P) | 1 (D1), 3 (D2), 5 (D3) → **P = 3** |
| Regiones (R) | R1 (1-2-8-4-3), R2 (3-4-8-6-5), R3 (5-6-8-7), R4 región externa → **R = 4** |

### Complejidad ciclomática

| Método | Cálculo | V(G) |
|---|---|---|
| Regiones | R = 4 | **4** |
| Aristas y nodos | E − N + 2 = 10 − 8 + 2 | **4** |
| Nodos predicado | P + 1 = 3 + 1 | **4** |

Los tres métodos coinciden: **V(G) = 4**. El módulo es **simple y de bajo riesgo**. Se necesitan como mínimo 4 casos de prueba.

### Caminos independientes y casos de prueba

| Camino | Recorrido | Entradas (asistidas, total, mínimo) | Resultado esperado | Test Vitest | Estado |
|---|---|---|---|---|---|
| C1 | 1 → 2 → 8 | 0, 0, 80 | 0 %, no cumple, "No hay sesiones registradas" | Camino 1: sin sesiones registradas | ✔ Correcto |
| C2 | 1 → 3 → 4 → 8 | 5, 4, 80 | 0 %, no cumple, "Datos inconsistentes" | Camino 2: datos inconsistentes | ✔ Correcto |
| C3 | 1 → 3 → 5 → 6 → 8 | 4, 5, 80 | 80 %, cumple, "Cumple el mínimo" | Camino 3: cumple el mínimo | ✔ Correcto |
| C4 | 1 → 3 → 5 → 7 → 8 | 2, 3, 80 | 66.67 %, no cumple, "No cumple el mínimo" | Camino 4: no cumple el mínimo | ✔ Correcto |

## 2.3 Reporte de cobertura

Resultado de `npx vitest run --coverage` sobre `src/logic/` (módulos McCabe y validaciones):

| Métrica | Cubierto | Porcentaje |
|---|---|---|
| Sentencias | 44 / 44 | 100 % |
| Ramas | 45 / 45 | 100 % |
| Funciones | 6 / 6 | 100 % |
| Líneas | 44 / 44 | 100 % |

Con los 9 casos de caminos básicos (5 + 4) se ejecutan todas las sentencias y todas las ramas de `registrarAsistencia()` y `calcularPorcentaje()`, lo que confirma que los caminos independientes calculados con V(G) son suficientes para cubrir el 100 % de las decisiones de ambos módulos.
