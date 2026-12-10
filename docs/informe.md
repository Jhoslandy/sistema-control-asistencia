<!-- Copia en texto del informe Word (Informe del proyecto/Informe_Trazabilidad_SCA_ReqView.docx), generada el 2026-12-10. Si el Word cambia, regenerar: pandoc -t gfm --wrap=none <docx> -->

Proyecto: Sistema de Control de Asistencia

Materia: Ingenieria de Software III – INF382

Autor: Aruquipa Coca Jose Andres

Publicado en: 2026-12-10

Índice

[1. DESCRIPCIÓN DEL SISTEMA [3](#descripción-del-sistema)](#descripción-del-sistema)

[1.1 Actores [3](#actores)](#actores)

[1.2 Alcance [3](#alcance)](#alcance)

[2. ARQUITECTURA DEL SISTEMA [3](#arquitectura-del-sistema)](#arquitectura-del-sistema)

[3. METODOLOGÍA DE DESARROLLO [3](#metodología-de-desarrollo)](#metodología-de-desarrollo)

[3.1 Elementos de Scrum aplicados [4](#elementos-de-scrum-aplicados)](#elementos-de-scrum-aplicados)

[3.2 Planificación de los sprints [4](#planificación-de-los-sprints)](#planificación-de-los-sprints)

[4. REQUERIMIENTOS FUNCIONALES [5](#requerimientos-funcionales)](#requerimientos-funcionales)

[4.1 REQ-F01 Registrar estudiantes [5](#req-f01-registrar-estudiantes)](#req-f01-registrar-estudiantes)

[4.2 REQ-F02 Registrar asistencia [5](#req-f02-registrar-asistencia)](#req-f02-registrar-asistencia)

[4.3 REQ-F03 Consultar historial [5](#req-f03-consultar-historial)](#req-f03-consultar-historial)

[4.4 REQ-F04 Calcular porcentaje de asistencia [5](#req-f04-calcular-porcentaje-de-asistencia)](#req-f04-calcular-porcentaje-de-asistencia)

[5. REQUERIMIENTOS NO FUNCIONALES [5](#requerimientos-no-funcionales)](#requerimientos-no-funcionales)

[5.1 REQ-NF01 Integridad de datos [6](#req-nf01-integridad-de-datos)](#req-nf01-integridad-de-datos)

[5.2 REQ-NF02 Disponibilidad durante horas académicas [6](#req-nf02-disponibilidad-durante-horas-académicas)](#req-nf02-disponibilidad-durante-horas-académicas)

[6. DIAGRAMA DE CASOS DE USO [6](#diagrama-de-casos-de-uso)](#diagrama-de-casos-de-uso)

[6.1 Descripción de los casos de uso [7](#descripción-de-los-casos-de-uso)](#descripción-de-los-casos-de-uso)

[6.2 Fichas de los casos de uso [7](#fichas-de-los-casos-de-uso)](#fichas-de-los-casos-de-uso)

[6.3 Matriz de trazabilidad Requerimiento – Caso de uso [9](#matriz-de-trazabilidad-requerimiento-caso-de-uso)](#matriz-de-trazabilidad-requerimiento-caso-de-uso)

[7. DIAGRAMA DE CLASES [10](#diagrama-de-clases)](#diagrama-de-clases)

[7.1 Matriz de trazabilidad Requerimiento – Clase [10](#matriz-de-trazabilidad-requerimiento-clase)](#matriz-de-trazabilidad-requerimiento-clase)

[8. DIAGRAMA ENTIDAD – RELACIÓN [10](#diagrama-entidad-relación)](#diagrama-entidad-relación)

[8.1 Matriz de trazabilidad Clase – Tabla [12](#matriz-de-trazabilidad-clase-tabla)](#matriz-de-trazabilidad-clase-tabla)

[9. MATRIZ DE TRAZABILIDAD COMPLETA [12](#matriz-de-trazabilidad-completa)](#matriz-de-trazabilidad-completa)

[10. PRUEBAS DEL SISTEMA [12](#pruebas-del-sistema)](#pruebas-del-sistema)

[10.1 Pruebas de caja negra [12](#pruebas-de-caja-negra)](#pruebas-de-caja-negra)

[10.2 Pruebas de caja blanca (complejidad ciclomática de McCabe) [19](#pruebas-de-caja-blanca-complejidad-ciclomática-de-mccabe)](#pruebas-de-caja-blanca-complejidad-ciclomática-de-mccabe)

**  
**

# DESCRIPCIÓN DEL SISTEMA

El Sistema de Control de Asistencia (SCA) es una aplicación que permite llevar el control de la asistencia de los estudiantes de una materia o curso. Reemplaza el registro manual en listas de papel por un registro digital, ordenado y confiable.

El sistema permite registrar a los estudiantes, registrar su asistencia en cada sesión de clase (Presente, Ausente, Tardanza o Licencia), consultar el historial de asistencia y calcular automáticamente el porcentaje de asistencia de cada estudiante, indicando si cumple o no con el mínimo exigido.

## Actores

- **Administrador:** registra y gestiona a los estudiantes.

- **Docente:** registra la asistencia de cada clase, consulta el historial y el porcentaje de asistencia.

## Alcance

El proyecto se desarrolla como una práctica de Aseguramiento de la Calidad del Software (QSA). Además del sistema, se documenta la trazabilidad desde los requerimientos hasta el diagrama de clases y se aplican pruebas de caja negra y de caja blanca, con el cálculo de la complejidad ciclomática de McCabe en los módulos de Registro de asistencia y Cálculo de porcentaje.

# ARQUITECTURA DEL SISTEMA

Para el SCA se utiliza una arquitectura cliente-servidor en capas (N-Tier), organizada con el patrón MVC (Modelo – Vista – Controlador). El cliente es una aplicación web hecha con React + Vite y el servidor es Supabase, que ofrece la base de datos PostgreSQL, la autenticación y una API lista para usar. Es una arquitectura sencilla, adecuada para un sistema pequeño, que separa responsabilidades y facilita probar cada parte por separado.

- **Capa de presentación (Vista) – React + Vite:** páginas y componentes para registrar estudiantes, registrar asistencia, consultar el historial y ver el porcentaje de asistencia.

- **Capa de lógica de negocio (Controlador / Servicios) – TypeScript:** valida los datos y aplica las reglas del sistema, como evitar registros duplicados y calcular el porcentaje de asistencia. Aquí están los módulos evaluados con McCabe: registrarAsistencia() y calcularPorcentaje().

- **Capa de datos (Modelo) – PostgreSQL en Supabase:** base de datos relacional con claves primarias, claves foráneas, restricciones UNIQUE y CHECK que garantizan la integridad de los datos (REQ-NF01). El acceso por rol se controla con Supabase Auth y Row Level Security.

La disponibilidad durante las horas académicas (REQ-NF02) se cubre publicando el frontend en un hosting web (por ejemplo Vercel o Netlify) y usando Supabase en la nube, que funciona las 24 horas.

**Tecnologías:** React + Vite (frontend), Supabase con PostgreSQL (base de datos, autenticación y API), Vitest para las pruebas unitarias y GitHub para el control de versiones. Como posible extensión, la misma aplicación puede instalarse en el celular como PWA o empaquetarse como app Android/iOS con Capacitor, sin reescribir el código.

# METODOLOGÍA DE DESARROLLO

Para el desarrollo del SCA se utilizó la metodología ágil Scrum, adaptada a un proyecto académico corto de cinco días (del sábado 5 al miércoles 9 de diciembre de 2026). Scrum organiza el trabajo en iteraciones cortas llamadas sprints; al final de cada sprint se revisa lo que se hizo y se ajusta lo que falta. Se eligió porque permite entregar avances funcionales en poco tiempo, ordenar el trabajo según la prioridad de los requerimientos y adaptarse a cambios durante el desarrollo, como la creación de sesiones de clase por el docente, que se incorporó en el último sprint.

## Elementos de Scrum aplicados

- Product Backlog: lista priorizada de los requerimientos del sistema (REQ-F01 a REQ-F04, REQ-NF01 y REQ-NF02), registrada en ReqView.

- Sprint Backlog: tareas tomadas del Product Backlog para cada sprint, por ejemplo diagramas, páginas, servicios y casos de prueba.

- Sprints cortos: la Guía de Scrum define sprints de duración fija de un mes o menos, y en la práctica suelen durar de 15 a 30 días. Por el plazo de cinco días del proyecto, los sprints se adaptaron a una duración de uno a dos días, manteniendo un objetivo y un entregable por sprint.

- Reunión diaria (Daily Scrum): revisión breve al inicio de cada día de lo realizado, lo pendiente y los problemas encontrados.

- Revisión del sprint (Sprint Review): al cerrar cada sprint se verificó el avance contra los requerimientos y la matriz de trazabilidad.

- Roles: el docente de la materia actúa como Product Owner, porque define los requerimientos del Proyecto; el estudiante cumple el rol de Scrum Master y de equipo de desarrollo, porque planifica, desarrolla y prueba el sistema.

## Planificación de los sprints

La siguiente tabla muestra los tres sprints del proyecto, su objetivo y el incremento entregado al final de cada uno.

| **Sprint** | **Fechas**            | **Objetivo**                      | **Incremento entregado**                                                                                                                                        |
|------------|-----------------------|-----------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Sprint 0   | Sáb 05/12 – Dom 06/12 | Documentación y diseño            | Requerimientos en ReqView, diagrama de casos de uso con sus fichas, diagrama de clases, diagrama E-R y matrices de trazabilidad.                                |
| Sprint 1   | Lun 07/12 – Mar 08/12 | Desarrollo de las funcionalidades | Base de datos en Supabase; páginas de inicio de sesión, estudiantes, materias, asistencia, historial y porcentaje (REQ-F01 a REQ-F04); clase ControlAsistencia. |
| Sprint 2   | Mié 09/12             | Pruebas y entrega                 | 6 pruebas de caja negra, 2 pruebas de caja blanca con McCabe, corrección de observaciones e informe final.                                                      |

Al cierre de cada sprint se obtuvo un incremento revisado: el Sprint 0 dejó la documentación con trazabilidad completa, el Sprint 1 un sistema funcional que cubre los requerimientos REQ-F01 a REQ-F04, y el Sprint 2 el sistema probado (CP-01 a CP-06 en estado PASS y V(G) verificada en los dos módulos) y listo para la defensa.

<table>
<colgroup>
<col style="width: 66%" />
<col style="width: 11%" />
<col style="width: 21%" />
</colgroup>
<thead>
<tr class="header">
<th><em><strong>Descripción</strong></em></th>
<th><em><strong>Tipo</strong></em></th>
<th><em><strong>Funcionalidad / Énfasis</strong></em></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><h1 id="requerimientos-funcionales">REQUERIMIENTOS FUNCIONALES</h1>
<p><strong>[SRS-1]</strong> Describen lo que el sistema debe hacer: las funciones y servicios que ofrece a sus usuarios (Administrador y Docente).</p></td>
<td></td>
<td></td>
</tr>
<tr class="even">
<td><h2 id="req-f01-registrar-estudiantes">REQ-F01 Registrar estudiantes</h2>
<p><strong>[SRS-2]</strong> El sistema debe permitir al Administrador registrar estudiantes con sus datos (código/CI, nombres, apellidos, carrera y curso o materia), validando que los campos obligatorios estén completos y que no exista otro estudiante con el mismo código.</p></td>
<td>Funcional</td>
<td>Base de datos confiable de estudiantes, sin duplicados.</td>
</tr>
<tr class="odd">
<td><h2 id="req-f02-registrar-asistencia">REQ-F02 Registrar asistencia</h2>
<p><strong>[SRS-3]</strong> El sistema debe permitir al Docente registrar la asistencia de cada estudiante en una sesión de clase, marcando su estado (Presente, Ausente, Tardanza o Licencia) y guardando automáticamente la fecha y la hora. No se debe permitir registrar dos veces la asistencia del mismo estudiante en la misma sesión.</p></td>
<td>Funcional</td>
<td>Control rápido de asistencia por sesión, sin registros duplicados.</td>
</tr>
<tr class="even">
<td><h2 id="req-f03-consultar-historial">REQ-F03 Consultar historial</h2>
<p><strong>[SRS-4]</strong> El sistema debe permitir consultar el historial de asistencia de un estudiante o de un curso, filtrando por rango de fechas, y mostrar para cada sesión la fecha y el estado registrado.</p></td>
<td>Funcional</td>
<td>Seguimiento y transparencia de la asistencia.</td>
</tr>
<tr class="odd">
<td><h2 id="req-f04-calcular-porcentaje-de-asistencia">REQ-F04 Calcular porcentaje de asistencia</h2>
<p><strong>[SRS-5]</strong> El sistema debe calcular el porcentaje de asistencia de cada estudiante como (sesiones asistidas / total de sesiones registradas) x 100 e indicar si cumple o no con el porcentaje mínimo de asistencia exigido. Si no hay sesiones registradas, debe mostrar un mensaje en lugar de calcular.</p></td>
<td>Funcional</td>
<td>Apoyo a la decisión académica (cumple / no cumple el mínimo).</td>
</tr>
<tr class="even">
<td><h1 id="requerimientos-no-funcionales">REQUERIMIENTOS NO FUNCIONALES</h1>
<p><strong>[SRS-6]</strong> Establecen los atributos de calidad que el sistema debe cumplir.</p></td>
<td></td>
<td></td>
</tr>
<tr class="odd">
<td><h2 id="req-nf01-integridad-de-datos">REQ-NF01 Integridad de datos</h2>
<p><strong>[SRS-7]</strong> El sistema debe garantizar la integridad de los datos: validar todas las entradas (campos obligatorios, formatos y rangos), impedir registros duplicados de estudiantes y de asistencia por estudiante y sesión, y mantener la integridad referencial en la base de datos (no puede existir una asistencia sin estudiante ni sesión válidos).</p></td>
<td>No funcional</td>
<td>Datos correctos, consistentes y sin duplicados.</td>
</tr>
<tr class="even">
<td><h2 id="req-nf02-disponibilidad-durante-horas-académicas">REQ-NF02 Disponibilidad durante horas académicas</h2>
<p><strong>[SRS-8]</strong> El sistema debe estar disponible durante el horario académico (lunes a sábado de 07:00 a 22:00), con una disponibilidad mínima del 99% en ese horario, para que los docentes puedan registrar la asistencia en cada clase.</p></td>
<td>No funcional</td>
<td>Servicio disponible en todo el horario de clases.</td>
</tr>
</tbody>
</table>

# DIAGRAMA DE CASOS DE USO

El diagrama muestra cómo los actores interactúan con el sistema. Cada caso de uso se origina en uno o más requerimientos de la sección anterior.

*Figura 1. Diagrama de casos de uso del SCA*

## Descripción de los casos de uso

| **Código** | **Caso de uso**                   | **Actor**              | **Descripción**                                                                                                  | **Requerimientos** |
|------------|-----------------------------------|------------------------|------------------------------------------------------------------------------------------------------------------|--------------------|
| CU-01      | Registrar estudiante              | Administrador          | Registra un estudiante con sus datos; incluye la validación de datos.                                            | REQ-F01, REQ-NF01  |
| CU-02      | Registrar asistencia              | Docente                | Marca el estado de asistencia de cada estudiante en una sesión; incluye la validación (sin duplicados).          | REQ-F02, REQ-NF01  |
| CU-03      | Consultar historial               | Administrador, Docente | Muestra las asistencias de un estudiante o curso en un rango de fechas.                                          | REQ-F03            |
| CU-04      | Calcular porcentaje de asistencia | Docente                | Calcula (asistencias / total de sesiones) x 100 e indica si cumple el mínimo. Extiende la consulta de historial. | REQ-F04            |
| CU-05      | Validar datos                     | Sistema                | Verifica campos obligatorios, formatos y que no existan registros duplicados.                                    | REQ-NF01           |

## Fichas de los casos de uso

Cada ficha detalla el actor, el objetivo y los requerimientos, clases y casos de prueba con los que se relaciona el caso de uso.

**Caso de Uso CU-01: Registrar estudiante**

| **Campo**                        | **Descripción**                                                                                                                                   |
|----------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| **Código**                       | CU-01                                                                                                                                             |
| **Nombre**                       | Registrar estudiante                                                                                                                              |
| **Objetivo**                     | Registrar a un estudiante nuevo con sus datos personales y académicos.                                                                            |
| **Descripción**                  | El Administrador ingresa código, nombres, apellidos y carrera. El sistema valida los datos (CU-05) y guarda al estudiante si el código no existe. |
| **Actor principal**              | Administrador                                                                                                                                     |
| **Actores secundarios**          | Sistema SCA, Base de datos (Supabase)                                                                                                             |
| **Prioridad**                    | Alta                                                                                                                                              |
| **Nivel**                        | Usuario                                                                                                                                           |
| **Frecuencia de uso**            | Al inicio del semestre o cuando llega un estudiante nuevo                                                                                         |
| **Requerimientos asociados**     | REQ-F01, REQ-NF01                                                                                                                                 |
| **Clases relacionadas**          | Administrador, Estudiante                                                                                                                         |
| **Casos de prueba relacionados** | CP-01, CP-05                                                                                                                                      |

**Caso de Uso CU-02: Registrar asistencia**

| **Campo**                        | **Descripción**                                                                                                                                                                                                                                                                    |
|----------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Código**                       | CU-02                                                                                                                                                                                                                                                                              |
| **Nombre**                       | Registrar asistencia                                                                                                                                                                                                                                                               |
| **Objetivo**                     | Registrar el estado de asistencia de cada estudiante en una sesión de clase.                                                                                                                                                                                                       |
| **Descripción**                  | Si la sesión no existe, el Docente la crea indicando la fecha (crearSesion()). El Docente elige el curso y la sesión, y marca a cada estudiante como Presente, Ausente, Tardanza o Licencia. El sistema valida (CU-05) que no haya registros duplicados y guarda con fecha y hora. |
| **Actor principal**              | Docente                                                                                                                                                                                                                                                                            |
| **Actores secundarios**          | Sistema SCA, Base de datos (Supabase)                                                                                                                                                                                                                                              |
| **Prioridad**                    | Alta                                                                                                                                                                                                                                                                               |
| **Nivel**                        | Usuario                                                                                                                                                                                                                                                                            |
| **Frecuencia de uso**            | En cada sesión de clase                                                                                                                                                                                                                                                            |
| **Requerimientos asociados**     | REQ-F02, REQ-NF01                                                                                                                                                                                                                                                                  |
| **Clases relacionadas**          | Docente, SesionClase, Asistencia, ControlAsistencia                                                                                                                                                                                                                                |
| **Casos de prueba relacionados** | CP-02, CP-05                                                                                                                                                                                                                                                                       |

**Caso de Uso CU-03: Consultar historial**

| **Campo**                        | **Descripción**                                                                                                                |
|----------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| **Código**                       | CU-03                                                                                                                          |
| **Nombre**                       | Consultar historial                                                                                                            |
| **Objetivo**                     | Consultar las asistencias registradas de un estudiante o de un curso.                                                          |
| **Descripción**                  | El usuario elige un estudiante o curso y un rango de fechas. El sistema muestra la lista de asistencias con su fecha y estado. |
| **Actor principal**              | Docente, Administrador                                                                                                         |
| **Actores secundarios**          | Sistema SCA, Base de datos (Supabase)                                                                                          |
| **Prioridad**                    | Media                                                                                                                          |
| **Nivel**                        | Usuario                                                                                                                        |
| **Frecuencia de uso**            | Cada vez que se necesita revisar el seguimiento                                                                                |
| **Requerimientos asociados**     | REQ-F03                                                                                                                        |
| **Clases relacionadas**          | Asistencia, ControlAsistencia                                                                                                  |
| **Casos de prueba relacionados** | CP-03                                                                                                                          |

**Caso de Uso CU-04: Calcular porcentaje de asistencia**

| **Campo**                        | **Descripción**                                                                                                                                  |
|----------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| **Código**                       | CU-04                                                                                                                                            |
| **Nombre**                       | Calcular porcentaje de asistencia                                                                                                                |
| **Objetivo**                     | Calcular el porcentaje de asistencia de un estudiante en un curso e indicar si cumple el mínimo.                                                 |
| **Descripción**                  | Extiende a CU-03. El sistema calcula (sesiones asistidas / total de sesiones registradas) × 100 y lo compara con el porcentaje mínimo del curso. |
| **Actor principal**              | Docente                                                                                                                                          |
| **Actores secundarios**          | Sistema SCA, Base de datos (Supabase)                                                                                                            |
| **Prioridad**                    | Alta                                                                                                                                             |
| **Nivel**                        | Usuario                                                                                                                                          |
| **Frecuencia de uso**            | Al consultar el historial o al cierre del semestre                                                                                               |
| **Requerimientos asociados**     | REQ-F04                                                                                                                                          |
| **Clases relacionadas**          | Curso, Asistencia, ControlAsistencia                                                                                                             |
| **Casos de prueba relacionados** | CP-04                                                                                                                                            |

**Caso de Uso CU-05: Validar datos**

| **Campo**                        | **Descripción**                                                                                                                                                        |
|----------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Código**                       | CU-05                                                                                                                                                                  |
| **Nombre**                       | Validar datos                                                                                                                                                          |
| **Objetivo**                     | Verificar que los datos sean correctos y que no existan duplicados antes de guardar.                                                                                   |
| **Descripción**                  | Caso incluido en CU-01 y CU-02. Revisa campos obligatorios, formatos y que no exista otro registro igual (mismo código de estudiante o misma asistencia en la sesión). |
| **Actor principal**              | Sistema (incluido)                                                                                                                                                     |
| **Actores secundarios**          | Base de datos (Supabase)                                                                                                                                               |
| **Prioridad**                    | Alta                                                                                                                                                                   |
| **Nivel**                        | Subfunción                                                                                                                                                             |
| **Frecuencia de uso**            | En cada registro                                                                                                                                                       |
| **Requerimientos asociados**     | REQ-NF01                                                                                                                                                               |
| **Clases relacionadas**          | Estudiante, Asistencia                                                                                                                                                 |
| **Casos de prueba relacionados** | CP-05                                                                                                                                                                  |

## Matriz de trazabilidad Requerimiento – Caso de uso

| **Requerimiento**                           | **Caso de uso**                                      |
|---------------------------------------------|------------------------------------------------------|
| REQ-F01 Registrar estudiantes               | CU-01                                                |
| REQ-F02 Registrar asistencia                | CU-02                                                |
| REQ-F03 Consultar historial                 | CU-03                                                |
| REQ-F04 Calcular porcentaje de asistencia   | CU-04                                                |
| REQ-NF01 Integridad de datos                | CU-05 (incluido en CU-01 y CU-02)                    |
| REQ-NF02 Disponibilidad en horas académicas | Todos (se cubre con la arquitectura y el despliegue) |

# DIAGRAMA DE CLASES

El diagrama de clases muestra la estructura del sistema. La clase ControlAsistencia concentra la lógica de negocio y contiene los dos módulos que se evaluarán con la complejidad ciclomática de McCabe: registrarAsistencia() y calcularPorcentaje().

*Figura 2. Diagrama de clases del SCA*

## Matriz de trazabilidad Requerimiento – Clase

| **Requerimiento** | **Clases asociadas**                                |
|-------------------|-----------------------------------------------------|
| REQ-F01           | Administrador, Estudiante                           |
| REQ-F02           | Docente, SesionClase, Asistencia, ControlAsistencia |
| REQ-F03           | Asistencia, ControlAsistencia                       |
| REQ-F04           | Curso, Asistencia, ControlAsistencia                |
| REQ-NF01          | Estudiante, Asistencia (validarDatos(), esValida()) |
| REQ-NF02          | Todas (despliegue del sistema)                      |

# DIAGRAMA ENTIDAD – RELACIÓN

El modelo de datos se representa con un diagrama entidad – relación en notación de Chen, dividido en dos figuras: la Figura 3 muestra las entidades, las relaciones (rombos) y sus cardinalidades, y la Figura 4 muestra los atributos de cada entidad (clave primaria, clave única, atributos compuestos y derivados). Administrador y Docente son especializaciones de Usuario, y la relación N:M inscrito entre Estudiante y Curso se implementa como la tabla inscripcion. La base de datos se implementa en PostgreSQL dentro de Supabase; las claves únicas y las restricciones cubren la integridad de datos (REQ-NF01).

*Figura 3. Diagrama E-R (notación Chen): entidades y relaciones*

*Figura 4. Diagrama E-R (notación Chen): atributos de las entidades*

## Matriz de trazabilidad Clase – Tabla

| **Clase**                             | **Tabla (PostgreSQL)**                                | **Requerimientos**                  |
|---------------------------------------|-------------------------------------------------------|-------------------------------------|
| Usuario, Administrador, Docente       | usuario (campo rol)                                   | REQ-F01, REQ-F02                    |
| Estudiante                            | estudiante                                            | REQ-F01, REQ-NF01                   |
| Curso                                 | curso                                                 | REQ-F04                             |
| SesionClase                           | sesion_clase                                          | REQ-F02                             |
| Asistencia                            | asistencia                                            | REQ-F02, REQ-F03, REQ-F04, REQ-NF01 |
| Relación Estudiante – Curso (\* a \*) | inscripcion                                           | REQ-F03, REQ-F04                    |
| ControlAsistencia                     | Sin tabla (lógica de negocio que consulta asistencia) | REQ-F02, REQ-F03, REQ-F04           |

# MATRIZ DE TRAZABILIDAD COMPLETA

La siguiente matriz relaciona cada requerimiento con su caso de uso, sus clases, sus tablas en la base de datos y su caso de prueba. Los casos de prueba se detallan en la sección de pruebas.

| **Requerimiento** | **Caso de uso** | **Clases**                                          | **Tablas (BD)**                 | **Caso de prueba** |
|-------------------|-----------------|-----------------------------------------------------|---------------------------------|--------------------|
| REQ-F01           | CU-01           | Administrador, Estudiante                           | usuario, estudiante             | CP-01              |
| REQ-F02           | CU-02           | Docente, SesionClase, Asistencia, ControlAsistencia | sesion_clase, asistencia        | CP-02              |
| REQ-F03           | CU-03           | Asistencia, ControlAsistencia                       | asistencia, sesion_clase        | CP-03              |
| REQ-F04           | CU-04           | Curso, Asistencia, ControlAsistencia                | curso, sesion_clase, asistencia | CP-04              |
| REQ-NF01          | CU-05           | Estudiante, Asistencia                              | estudiante, asistencia          | CP-05, CP-06       |

# PRUEBAS DEL SISTEMA

En esta sección se documentan las pruebas del SCA siguiendo el material del docente: seis pruebas de caja negra ejecutadas sobre la aplicación web en funcionamiento y dos pruebas de caja blanca, con la complejidad ciclomática de McCabe, sobre los módulos registrarAsistencia() y calcularPorcentaje() de la clase ControlAsistencia.

## Pruebas de caja negra

Las pruebas de caja negra evalúan el sistema solo por sus entradas y salidas, sin revisar el código. Se aplicaron las técnicas de partición en clases de equivalencia (clases válidas e inválidas) y análisis de valores límite. Las pruebas se ejecutaron el 09/12/2026 en la aplicación web (React + Vite con Supabase), con los usuarios Administrador y Docente. La siguiente tabla indica qué casos de prueba cubren cada requerimiento (trazabilidad).

| **Requerimiento**                         | **Casos de prueba** |
|-------------------------------------------|---------------------|
| REQ-F01 Registrar estudiantes             | CP-01               |
| REQ-F02 Registrar asistencia              | CP-02               |
| REQ-F03 Consultar historial               | CP-03               |
| REQ-F04 Calcular porcentaje de asistencia | CP-04               |
| REQ-NF01 Integridad de datos              | CP-05, CP-06        |

**CP-01: Registro de estudiante con datos válidos**

Técnica: Partición de equivalencia (clase válida). Requerimiento: REQ-F01 (CU-01).

<table>
<colgroup>
<col style="width: 26%" />
<col style="width: 73%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>IDENTIFICADOR</strong></th>
<th>CP-01</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>DESCRIPCIÓN</strong></td>
<td>Validar que el Administrador registre un estudiante cuando todos los datos son válidos y el código no existe.</td>
</tr>
<tr class="even">
<td><strong>PRECONDICIONES</strong></td>
<td>Sesión iniciada como Administrador. Existe el curso INF-382 y el código 1006 no está registrado.</td>
</tr>
<tr class="odd">
<td><strong>DATOS DE ENTRADA</strong></td>
<td><p>Código / CI: 1006</p>
<p>Nombres: Fernando</p>
<p>Apellidos: Mamani Cruz</p>
<p>Carrera: Informática</p>
<p>Curso: INF-382 - Ingeniería de Software III</p></td>
</tr>
<tr class="even">
<td><strong>PASOS A SEGUIR</strong></td>
<td><p>1. Ingresar a la opción "Estudiantes".</p>
<p>2. Llenar el formulario con los datos de entrada.</p>
<p>3. Hacer clic en "Registrar".</p></td>
</tr>
<tr class="odd">
<td><strong>RESULTADO ESPERADO</strong></td>
<td>El sistema guarda al estudiante, muestra un mensaje de confirmación y lo agrega a la lista de estudiantes registrados.</td>
</tr>
<tr class="even">
<td><strong>RESULTADO OBTENIDO</strong></td>
<td>El sistema mostró "Estudiante registrado correctamente" y el estudiante 1006 – Mamani Cruz Fernando aparece en la lista (7 registrados).</td>
</tr>
<tr class="odd">
<td><strong>ESTADO</strong></td>
<td><strong>PASS</strong></td>
</tr>
</tbody>
</table>

**Evidencia de la prueba**

*Figura 5. Evidencia CP-01: estudiante 1006 registrado correctamente*

**CP-02: Registro de asistencia de una sesión**

Técnica: Partición de equivalencia (clases válidas: Presente, Ausente, Tardanza y Licencia). Requerimiento: REQ-F02 (CU-02).

<table>
<colgroup>
<col style="width: 26%" />
<col style="width: 73%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>IDENTIFICADOR</strong></th>
<th>CP-02</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>DESCRIPCIÓN</strong></td>
<td>Validar que el Docente registre la asistencia de una sesión con los cuatro estados permitidos, que la fecha y hora se guarden automáticamente y que no se pueda registrar dos veces.</td>
</tr>
<tr class="even">
<td><strong>PRECONDICIONES</strong></td>
<td>Sesión iniciada como Docente. El curso INF-382 tiene 7 estudiantes inscritos y la sesión del 30/11/2026 no tiene registros.</td>
</tr>
<tr class="odd">
<td><strong>DATOS DE ENTRADA</strong></td>
<td><p>Curso: INF-382; Sesión: 2026-11-30 - Pruebas de caja negra</p>
<p>1002: Presente; 1003: Ausente; 1004: Tardanza; 1006: Licencia</p>
<p>1001: Presente; 1005: Presente; 10800256: Ausente</p></td>
</tr>
<tr class="even">
<td><strong>PASOS A SEGUIR</strong></td>
<td><p>1. Ingresar a la opción "Asistencia".</p>
<p>2. Elegir el curso INF-382 y la sesión del 30/11/2026.</p>
<p>3. Marcar el estado de cada estudiante.</p>
<p>4. Hacer clic en "Guardar asistencia".</p></td>
</tr>
<tr class="odd">
<td><strong>RESULTADO ESPERADO</strong></td>
<td>El sistema guarda las 7 asistencias con la fecha y hora actuales y ya no permite volver a registrarlas en la misma sesión.</td>
</tr>
<tr class="even">
<td><strong>RESULTADO OBTENIDO</strong></td>
<td>Se mostró "Asistencia registrada correctamente". Los 7 estudiantes pasaron a "Ya registrados" con su estado y el botón cambió a "Sesión completa", por lo que no se puede duplicar. La fecha y hora de registro se ve en el historial (CP-03).</td>
</tr>
<tr class="odd">
<td><strong>ESTADO</strong></td>
<td><strong>PASS</strong></td>
</tr>
</tbody>
</table>

**Evidencia de la prueba**

*Figura 6. Evidencia CP-02: asistencia de la sesión del 30/11/2026 registrada*

**CP-03: Consulta del historial por rango de fechas**

Técnica: Partición de equivalencia (rango válido) y valores límite (fechas extremas del rango). Requerimiento: REQ-F03 (CU-03).

<table>
<colgroup>
<col style="width: 26%" />
<col style="width: 73%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>IDENTIFICADOR</strong></th>
<th>CP-03</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>DESCRIPCIÓN</strong></td>
<td>Validar que el historial muestre solo las asistencias del estudiante dentro del rango de fechas, con la fecha y el estado.</td>
</tr>
<tr class="even">
<td><strong>PRECONDICIONES</strong></td>
<td>Sesión iniciada como Docente. El estudiante 1001 tiene asistencias el 16/11, 23/11, 30/11 y 07/12/2026.</td>
</tr>
<tr class="odd">
<td><strong>DATOS DE ENTRADA</strong></td>
<td><p>Consultar por: Estudiante</p>
<p>Estudiante: 1001 - Quispe Mamani Ana</p>
<p>Desde: 23/11/2026</p>
<p>Hasta: 07/12/2026</p></td>
</tr>
<tr class="even">
<td><strong>PASOS A SEGUIR</strong></td>
<td><p>1. Ingresar a la opción "Historial".</p>
<p>2. Elegir "Estudiante" y seleccionar al estudiante 1001.</p>
<p>3. Ingresar las fechas Desde y Hasta.</p>
<p>4. Hacer clic en "Consultar".</p></td>
</tr>
<tr class="odd">
<td><strong>RESULTADO ESPERADO</strong></td>
<td>Se listan las asistencias del 23/11, 30/11 y 07/12/2026 (incluye las dos fechas límite) y no la del 16/11, con fecha, tema, estado y fecha y hora de registro.</td>
</tr>
<tr class="even">
<td><strong>RESULTADO OBTENIDO</strong></td>
<td>Se listaron 3 registros (23/11, 30/11 y 07/12/2026) en estado Presente con su fecha y hora de registro. La asistencia del 16/11 quedó fuera del rango.</td>
</tr>
<tr class="odd">
<td><strong>ESTADO</strong></td>
<td><strong>PASS</strong></td>
</tr>
</tbody>
</table>

**Evidencia de la prueba**

*Figura 7. Evidencia CP-03: historial del estudiante 1001 entre el 23/11 y el 07/12/2026*

**CP-04: Porcentaje de asistencia en el valor límite (80 %)**

Técnica: Análisis de valores límite (porcentaje mínimo del curso = 80 %). Requerimiento: REQ-F04 (CU-04).

<table>
<colgroup>
<col style="width: 26%" />
<col style="width: 73%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>IDENTIFICADOR</strong></th>
<th>CP-04</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>DESCRIPCIÓN</strong></td>
<td>Validar el cálculo (asistidas / total de sesiones) × 100 y que un estudiante con exactamente el mínimo (80 %) cumpla y uno por debajo no cumpla.</td>
</tr>
<tr class="even">
<td><strong>PRECONDICIONES</strong></td>
<td>Sesión iniciada como Docente. El curso INF-382 tiene un mínimo de 80 % y 5 sesiones registradas. Asistidas = Presente + Tardanza.</td>
</tr>
<tr class="odd">
<td><strong>DATOS DE ENTRADA</strong></td>
<td><p>Curso: INF-382</p>
<p>1001: 4 de 5 sesiones asistidas</p>
<p>1005: 4 de 5 (incluye una Tardanza)</p>
<p>1004: 3 de 5</p>
<p>10800256: 0 de 5</p></td>
</tr>
<tr class="even">
<td><strong>PASOS A SEGUIR</strong></td>
<td><p>1. Ingresar a la opción "Porcentaje".</p>
<p>2. Seleccionar el curso INF-382.</p>
<p>3. Revisar el porcentaje y el resultado de cada estudiante.</p></td>
</tr>
<tr class="odd">
<td><strong>RESULTADO ESPERADO</strong></td>
<td>4/5 = 80 % → "Cumple el mínimo" (valor límite). 3/5 = 60 % → "No cumple el mínimo". 0/5 = 0 % → "No cumple el mínimo" (límite inferior).</td>
</tr>
<tr class="even">
<td><strong>RESULTADO OBTENIDO</strong></td>
<td>El sistema mostró 80 % "Cumple el mínimo" para 1001, 1002 y 1005; 60 % "No cumple el mínimo" para 1004; y 0 % "No cumple el mínimo" para 10800256.</td>
</tr>
<tr class="odd">
<td><strong>ESTADO</strong></td>
<td><strong>PASS</strong></td>
</tr>
</tbody>
</table>

**Evidencia de la prueba**

*Figura 8. Evidencia CP-04: porcentaje de asistencia del curso INF-382*

**CP-05: Datos vacíos o con formato inválido**

Técnica: Partición de equivalencia (clases inválidas: dato nulo y formato incorrecto). Requerimiento: REQ-NF01 (CU-05).

<table>
<colgroup>
<col style="width: 26%" />
<col style="width: 73%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>IDENTIFICADOR</strong></th>
<th>CP-05</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>DESCRIPCIÓN</strong></td>
<td>Validar que el sistema rechace datos vacíos o con formato incorrecto, muestre un mensaje por cada error y no guarde nada.</td>
</tr>
<tr class="even">
<td><strong>PRECONDICIONES</strong></td>
<td>Sesión iniciada como Administrador.</td>
</tr>
<tr class="odd">
<td><strong>DATOS DE ENTRADA</strong></td>
<td><p>Código / CI: 10#6</p>
<p>Nombres: Ana2</p>
<p>Apellidos: Quispe@</p>
<p>Carrera: (vacío)</p>
<p>Curso: (sin seleccionar)</p></td>
</tr>
<tr class="even">
<td><strong>PASOS A SEGUIR</strong></td>
<td><p>1. Ingresar a la opción "Estudiantes".</p>
<p>2. Llenar el formulario con los datos de entrada.</p>
<p>3. Hacer clic en "Registrar".</p></td>
</tr>
<tr class="odd">
<td><strong>RESULTADO ESPERADO</strong></td>
<td>El sistema no registra al estudiante y muestra los mensajes de campo obligatorio, formato del código, nombres, apellidos y curso.</td>
</tr>
<tr class="even">
<td><strong>RESULTADO OBTENIDO</strong></td>
<td>No se registró al estudiante y se mostraron 5 mensajes: "Todos los campos son obligatorios", "El código/CI debe tener de 3 a 15 caracteres (letras, números o guion)", "Nombres solo admite letras y espacios (2 a 80)", "Apellidos solo admite letras y espacios (2 a 80)" y "Debe seleccionar un curso".</td>
</tr>
<tr class="odd">
<td><strong>ESTADO</strong></td>
<td><strong>PASS</strong></td>
</tr>
</tbody>
</table>

**Evidencia de la prueba**

*Figura 9. Evidencia CP-05: mensajes de validación por datos inválidos*

**CP-06: Estudiante ya inscrito en la misma materia**

Técnica: Partición de equivalencia (clase inválida: estudiante ya inscrito en la materia). Requerimientos: REQ-NF01 y REQ-F01.

<table>
<colgroup>
<col style="width: 26%" />
<col style="width: 73%" />
</colgroup>
<thead>
<tr class="header">
<th><strong>IDENTIFICADOR</strong></th>
<th>CP-06</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>DESCRIPCIÓN</strong></td>
<td>Validar que el sistema no permita inscribir dos veces al mismo estudiante en la misma materia (el mismo código sí puede inscribirse en otra materia).</td>
</tr>
<tr class="even">
<td><strong>PRECONDICIONES</strong></td>
<td>Sesión iniciada como Administrador. El estudiante 1001 - Quispe Mamani Ana ya está inscrito en INF-382.</td>
</tr>
<tr class="odd">
<td><strong>DATOS DE ENTRADA</strong></td>
<td><p>Código / CI: 1001</p>
<p>Nombres: Ana</p>
<p>Apellidos: Quispe Mamani</p>
<p>Carrera: Informática</p>
<p>Curso: INF-382 - Ingeniería de Software III</p></td>
</tr>
<tr class="even">
<td><strong>PASOS A SEGUIR</strong></td>
<td><p>1. Ingresar a la opción "Estudiantes".</p>
<p>2. Llenar el formulario con los datos de entrada.</p>
<p>3. Hacer clic en "Registrar".</p></td>
</tr>
<tr class="odd">
<td><strong>RESULTADO ESPERADO</strong></td>
<td>El sistema no duplica la inscripción y muestra el mensaje "El estudiante ya está inscrito en esta materia".</td>
</tr>
<tr class="even">
<td><strong>RESULTADO OBTENIDO</strong></td>
<td>El sistema mostró "El estudiante ya está inscrito en esta materia" y la lista siguió con 8 estudiantes; 1001 continúa inscrito solo en INF-382.</td>
</tr>
<tr class="odd">
<td><strong>ESTADO</strong></td>
<td><strong>PASS</strong></td>
</tr>
</tbody>
</table>

**Evidencia de la prueba**

*Figura 10. Evidencia CP-06: rechazo de la inscripción repetida del estudiante 1001 en INF-382*

Resultado: las 6 pruebas de caja negra (CP-01 a CP-06) obtuvieron el estado PASS; el sistema se comportó según los requerimientos REQ-F01 a REQ-F04 y REQ-NF01.

## Pruebas de caja blanca (complejidad ciclomática de McCabe)

La prueba de caminos básicos es una técnica de caja blanca que usa la estructura lógica interna del programa para diseñar los casos de prueba. Para cada módulo se siguen los pasos del taller del docente: (1) código con nodos numerados, (2) diagrama de flujo, (3) grafo de flujo, (4) cálculo de la complejidad ciclomática V(G) por tres métodos, (5) caminos independientes y (6) un caso de prueba por camino. Los métodos de cálculo son:

- Método 1, regiones: $V(G) = R$ (número de regiones del grafo, incluida la externa).

- Método 2, aristas y nodos: $V(G) = E - N + 2$ (E = aristas, N = nodos).

- Método 3, nodos de decisión: $V(G) = P + 1$ (P = nodos predicado).

Escala de McCabe: 1 a 10, programa simple y de bajo riesgo; 11 a 20, moderado; 21 a 50, complejo y de alto riesgo; más de 50, no se puede probar. Los dos módulos están en src/logic/controlAsistencia.ts y sus casos de prueba se automatizaron con Vitest (tests/cajaBlanca.test.ts).

**Módulo 1: registrarAsistencia() – Registro de asistencia (REQ-F02)**

Paso 1. Código con nodos numerados (fragmento de src/logic/controlAsistencia.ts). Cada decisión se marca como D1, D2… y el número entre paréntesis es el nodo del grafo.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>registrarAsistencia(estudiante, sesion, estado, idsYaRegistrados) {</p>
<p>let resultado</p>
<p>if (estudiante == null) { // (1) D1</p>
<p>resultado = { ok: false, mensaje: 'Estudiante no válido' } // (2)</p>
<p>} else if (sesion == null) { // (3) D2</p>
<p>resultado = { ok: false, mensaje: 'Sesión no válida' } // (4)</p>
<p>} else if (ESTADOS.indexOf(estado) == -1) { // (5) D3</p>
<p>resultado = { ok: false, mensaje: 'Estado no válido' } // (6)</p>
<p>} else if (idsYaRegistrados.indexOf(estudiante.idEstudiante) != -1) { // (7) D4</p>
<p>resultado = { ok: false,</p>
<p>mensaje: 'La asistencia ya fue registrada en esta sesión' } // (8)</p>
<p>} else {</p>
<p>resultado = { ok: true, mensaje: 'Asistencia registrada',</p>
<p>asistencia: { estudianteId, sesionId, estado,</p>
<p>fechaHora: new Date().toISOString() } } // (9)</p>
<p>}</p>
<p>return resultado // (10)</p>
<p>}</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

**Paso 2. Diagrama de flujo**

*Figura 11. Diagrama de flujo del módulo registrarAsistencia()*

**Paso 3. Grafo de flujo**

*Figura 12. Grafo de flujo del módulo registrarAsistencia()*

Elementos del grafo de flujo:

| **Nodos (N)**           | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 → N = 10                                                      |
|-------------------------|---------------------------------------------------------------------------------------------|
| **Aristas (E)**         | 1-2, 1-3, 2-10, 3-4, 3-5, 4-10, 5-6, 5-7, 6-10, 7-8, 7-9, 8-10, 9-10 → E = 13               |
| **Nodos predicado (P)** | 1 (D1), 3 (D2), 5 (D3), 7 (D4) → P = 4                                                      |
| **Regiones (R)**        | R1 (1-2-10-4-3), R2 (3-4-10-6-5), R3 (5-6-10-8-7), R4 (7-8-10-9), R5 región externa → R = 5 |

**Paso 4. Complejidad ciclomática**

| **Método**      | **Cálculo**                            | **V(G)** |
|-----------------|----------------------------------------|----------|
| Regiones        | $$V(G) = R = 5$$                       | 5        |
| Aristas y nodos | $$V(G) = E - N + 2 = 13 - 10 + 2 = 5$$ | 5        |
| Nodos predicado | $$V(G) = P + 1 = 4 + 1 = 5$$           | 5        |

Los tres métodos coinciden: V(G) = 5. Según la escala de McCabe (1 a 10), el módulo es simple y de bajo riesgo, y se necesitan como mínimo 5 casos de prueba para recorrer todos los caminos independientes.

**Paso 5 y 6. Caminos independientes y casos de prueba**

| **Camino** | **Recorrido**          | **Entradas**                                   | **Resultado esperado**                           | **Resultado obtenido** | **Estado** |
|------------|------------------------|------------------------------------------------|--------------------------------------------------|------------------------|------------|
| C1         | 1 → 2 → 10             | estudiante = null, sesión 10, "Presente", \[\] | "Estudiante no válido"                           | Igual al esperado      | **PASS**   |
| C2         | 1 → 3 → 4 → 10         | estudiante 1, sesión = null, "Presente", \[\]  | "Sesión no válida"                               | Igual al esperado      | **PASS**   |
| C3         | 1 → 3 → 5 → 6 → 10     | estudiante 1, sesión 10, "Falta", \[\]         | "Estado no válido"                               | Igual al esperado      | **PASS**   |
| C4         | 1 → 3 → 5 → 7 → 8 → 10 | estudiante 1, sesión 10, "Presente", \[1\]     | "La asistencia ya fue registrada en esta sesión" | Igual al esperado      | **PASS**   |
| C5         | 1 → 3 → 5 → 7 → 9 → 10 | estudiante 1, sesión 10, "Tardanza", \[2, 3\]  | ok = true, estado Tardanza, fechaHora asignada   | Igual al esperado      | **PASS**   |

**Módulo 2: calcularPorcentaje() – Cálculo del porcentaje de asistencia (REQ-F04)**

Paso 1. Código con nodos numerados (fragmento de src/logic/controlAsistencia.ts). Cada decisión se marca como D1, D2… y el número entre paréntesis es el nodo del grafo.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>calcularPorcentaje(asistidas, totalSesiones, porcentajeMinimo) {</p>
<p>let resultado</p>
<p>if (totalSesiones == 0) { // (1) D1</p>
<p>resultado = { porcentaje: 0, cumple: false,</p>
<p>mensaje: 'No hay sesiones registradas' } // (2)</p>
<p>} else if (asistidas &gt; totalSesiones) { // (3) D2</p>
<p>resultado = { porcentaje: 0, cumple: false,</p>
<p>mensaje: 'Datos inconsistentes' } // (4)</p>
<p>} else {</p>
<p>const porcentaje =</p>
<p>Math.round(((asistidas * 100) / totalSesiones) * 100) / 100 // (5)</p>
<p>if (porcentaje &gt;= porcentajeMinimo) { // (5) D3</p>
<p>resultado = { porcentaje, cumple: true,</p>
<p>mensaje: 'Cumple el mínimo' } // (6)</p>
<p>} else {</p>
<p>resultado = { porcentaje, cumple: false,</p>
<p>mensaje: 'No cumple el mínimo' } // (7)</p>
<p>}</p>
<p>}</p>
<p>return resultado // (8)</p>
<p>}</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

El cálculo del porcentaje y la condición D3 forman un solo nodo (5), porque una secuencia de instrucciones seguida de una decisión se representa con un único nodo en el grafo de flujo.

**Paso 2. Diagrama de flujo**

*Figura 13. Diagrama de flujo del módulo calcularPorcentaje()*

**Paso 3. Grafo de flujo**

*Figura 14. Grafo de flujo del módulo calcularPorcentaje()*

Elementos del grafo de flujo:

| **Nodos (N)**           | 1, 2, 3, 4, 5, 6, 7, 8 → N = 8                                          |
|-------------------------|-------------------------------------------------------------------------|
| **Aristas (E)**         | 1-2, 1-3, 2-8, 3-4, 3-5, 4-8, 5-6, 5-7, 6-8, 7-8 → E = 10               |
| **Nodos predicado (P)** | 1 (D1), 3 (D2), 5 (D3) → P = 3                                          |
| **Regiones (R)**        | R1 (1-2-8-4-3), R2 (3-4-8-6-5), R3 (5-6-8-7), R4 región externa → R = 4 |

**Paso 4. Complejidad ciclomática**

| **Método**      | **Cálculo**                           | **V(G)** |
|-----------------|---------------------------------------|----------|
| Regiones        | $$V(G) = R = 4$$                      | 4        |
| Aristas y nodos | $$V(G) = E - N + 2 = 10 - 8 + 2 = 4$$ | 4        |
| Nodos predicado | $$V(G) = P + 1 = 3 + 1 = 4$$          | 4        |

Los tres métodos coinciden: V(G) = 4. Según la escala de McCabe (1 a 10), el módulo es simple y de bajo riesgo, y se necesitan como mínimo 4 casos de prueba para recorrer todos los caminos independientes.

**Paso 5 y 6. Caminos independientes y casos de prueba**

| **Camino** | **Recorrido**     | **Entradas**                    | **Resultado esperado**                        | **Resultado obtenido** | **Estado** |
|------------|-------------------|---------------------------------|-----------------------------------------------|------------------------|------------|
| C1         | 1 → 2 → 8         | asistidas 0, total 0, mínimo 80 | 0 %, no cumple, "No hay sesiones registradas" | Igual al esperado      | **PASS**   |
| C2         | 1 → 3 → 4 → 8     | asistidas 5, total 4, mínimo 80 | 0 %, no cumple, "Datos inconsistentes"        | Igual al esperado      | **PASS**   |
| C3         | 1 → 3 → 5 → 6 → 8 | asistidas 4, total 5, mínimo 80 | 80 %, cumple, "Cumple el mínimo"              | Igual al esperado      | **PASS**   |
| C4         | 1 → 3 → 5 → 7 → 8 | asistidas 2, total 3, mínimo 80 | 66.67 %, no cumple, "No cumple el mínimo"     | Igual al esperado      | **PASS**   |

**Resultado de la ejecución**

Los 9 casos de caminos básicos (5 + 4) se ejecutaron con Vitest y todos pasaron. El reporte de cobertura de src/logic/controlAsistencia.ts muestra 100 % de sentencias, 100 % de ramas y 100 % de funciones, lo que confirma que los caminos independientes calculados con V(G) recorren todas las decisiones de ambos módulos.

*Figura 15. Ejecución de las pruebas de caja blanca y reporte de cobertura en Vitest*
