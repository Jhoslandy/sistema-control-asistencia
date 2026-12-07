<!-- Copia en texto del informe Word (Informe del proyecto/Informe_Trazabilidad_SCA_ReqView.docx), generada el 2026-12-07. Si el Word cambia, regenerar: pandoc -t gfm --wrap=none <docx> -->

Proyecto: Sistema de Control de Asistencia

Document: SRS

Autor: Aruquipa Coca Jose Andres

Publicado en: 2026-12-06

Índice

[1. DESCRIPCIÓN DEL SISTEMA 3](#descripción-del-sistema)

[1.1 Actores 3](#actores)

[1.2 Alcance 3](#alcance)

[2. ARQUITECTURA DEL SISTEMA 3](#arquitectura-del-sistema)

[**3.** REQUERIMIENTOS FUNCIONALES 4](#requerimientos-funcionales)

[3.1 REQ-F01 Registrar estudiantes 4](#req-f01-registrar-estudiantes)

[3.2 REQ-F02 Registrar asistencia 4](#req-f02-registrar-asistencia)

[3.3 REQ-F03 Consultar historial 4](#req-f03-consultar-historial)

[3.4 REQ-F04 Calcular porcentaje de asistencia 4](#req-f04-calcular-porcentaje-de-asistencia)

[4. REQUERIMIENTOS NO FUNCIONALES 4](#requerimientos-no-funcionales)

[4.1 REQ-NF01 Integridad de datos 5](#req-nf01-integridad-de-datos)

[4.2 REQ-NF02 Disponibilidad durante horas académicas 5](#req-nf02-disponibilidad-durante-horas-académicas)

[5. DIAGRAMA DE CASOS DE USO 5](#diagrama-de-casos-de-uso)

[5.1 Descripción de los casos de uso 6](#descripción-de-los-casos-de-uso)

[5.2 Fichas de los casos de uso 6](#fichas-de-los-casos-de-uso)

[5.3 Matriz de trazabilidad Requerimiento – Caso de uso 8](#matriz-de-trazabilidad-requerimiento-caso-de-uso)

[6. DIAGRAMA DE CLASES 9](#diagrama-de-clases)

[6.1 Matriz de trazabilidad Requerimiento – Clase 9](#matriz-de-trazabilidad-requerimiento-clase)

[7. DIAGRAMA ENTIDAD – RELACIÓN 9](#diagrama-entidad-relación)

[7.1 Matriz de trazabilidad Clase – Tabla 10](#matriz-de-trazabilidad-clase-tabla)

[8. MATRIZ DE TRAZABILIDAD COMPLETA 11](#matriz-de-trazabilidad-completa)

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

<table>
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

| **Código** | **Caso de uso** | **Actor** | **Descripción** | **Requerimientos** |
| ---------- | --------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------ |
| CU-01 | Registrar estudiante | Administrador | Registra un estudiante con sus datos; incluye la validación de datos. | REQ-F01, REQ-NF01 |
| CU-02 | Registrar asistencia | Docente | Marca el estado de asistencia de cada estudiante en una sesión; incluye la validación (sin duplicados). | REQ-F02, REQ-NF01 |
| CU-03 | Consultar historial | Administrador, Docente | Muestra las asistencias de un estudiante o curso en un rango de fechas. | REQ-F03 |
| CU-04 | Calcular porcentaje de asistencia | Docente | Calcula (asistencias / total de sesiones) x 100 e indica si cumple el mínimo. Extiende la consulta de historial. | REQ-F04 |
| CU-05 | Validar datos | Sistema | Verifica campos obligatorios, formatos y que no existan registros duplicados. | REQ-NF01 |

## Fichas de los casos de uso

Cada ficha detalla el actor, el objetivo y los requerimientos, clases y casos de prueba con los que se relaciona el caso de uso.

**Caso de Uso CU-01: Registrar estudiante**

| **Campo** | **Descripción** |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Código** | CU-01 |
| **Nombre** | Registrar estudiante |
| **Objetivo** | Registrar a un estudiante nuevo con sus datos personales y académicos. |
| **Descripción** | El Administrador ingresa código, nombres, apellidos y carrera. El sistema valida los datos (CU-05) y guarda al estudiante si el código no existe. |
| **Actor principal** | Administrador |
| **Actores secundarios** | Sistema SCA, Base de datos (Supabase) |
| **Prioridad** | Alta |
| **Nivel** | Usuario |
| **Frecuencia de uso** | Al inicio del semestre o cuando llega un estudiante nuevo |
| **Requerimientos asociados** | REQ-F01, REQ-NF01 |
| **Clases relacionadas** | Administrador, Estudiante |
| **Casos de prueba relacionados** | CP-01, CP-05 |

**Caso de Uso CU-02: Registrar asistencia**

| **Campo** | **Descripción** |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Código** | CU-02 |
| **Nombre** | Registrar asistencia |
| **Objetivo** | Registrar el estado de asistencia de cada estudiante en una sesión de clase. |
| **Descripción** | El Docente elige el curso y la sesión, y marca a cada estudiante como Presente, Ausente, Tardanza o Licencia. El sistema valida (CU-05) que no haya registros duplicados y guarda con fecha y hora. |
| **Actor principal** | Docente |
| **Actores secundarios** | Sistema SCA, Base de datos (Supabase) |
| **Prioridad** | Alta |
| **Nivel** | Usuario |
| **Frecuencia de uso** | En cada sesión de clase |
| **Requerimientos asociados** | REQ-F02, REQ-NF01 |
| **Clases relacionadas** | Docente, SesionClase, Asistencia, ControlAsistencia |
| **Casos de prueba relacionados** | CP-02, CP-05 |

**Caso de Uso CU-03: Consultar historial**

| **Campo** | **Descripción** |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Código** | CU-03 |
| **Nombre** | Consultar historial |
| **Objetivo** | Consultar las asistencias registradas de un estudiante o de un curso. |
| **Descripción** | El usuario elige un estudiante o curso y un rango de fechas. El sistema muestra la lista de asistencias con su fecha y estado. |
| **Actor principal** | Docente, Administrador |
| **Actores secundarios** | Sistema SCA, Base de datos (Supabase) |
| **Prioridad** | Media |
| **Nivel** | Usuario |
| **Frecuencia de uso** | Cada vez que se necesita revisar el seguimiento |
| **Requerimientos asociados** | REQ-F03 |
| **Clases relacionadas** | Asistencia, ControlAsistencia |
| **Casos de prueba relacionados** | CP-03 |

**Caso de Uso CU-04: Calcular porcentaje de asistencia**

| **Campo** | **Descripción** |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Código** | CU-04 |
| **Nombre** | Calcular porcentaje de asistencia |
| **Objetivo** | Calcular el porcentaje de asistencia de un estudiante en un curso e indicar si cumple el mínimo. |
| **Descripción** | Extiende a CU-03. El sistema calcula (sesiones asistidas / total de sesiones registradas) × 100 y lo compara con el porcentaje mínimo del curso. |
| **Actor principal** | Docente |
| **Actores secundarios** | Sistema SCA, Base de datos (Supabase) |
| **Prioridad** | Alta |
| **Nivel** | Usuario |
| **Frecuencia de uso** | Al consultar el historial o al cierre del semestre |
| **Requerimientos asociados** | REQ-F04 |
| **Clases relacionadas** | Curso, Asistencia, ControlAsistencia |
| **Casos de prueba relacionados** | CP-04 |

**Caso de Uso CU-05: Validar datos**

| **Campo** | **Descripción** |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Código** | CU-05 |
| **Nombre** | Validar datos |
| **Objetivo** | Verificar que los datos sean correctos y que no existan duplicados antes de guardar. |
| **Descripción** | Caso incluido en CU-01 y CU-02. Revisa campos obligatorios, formatos y que no exista otro registro igual (mismo código de estudiante o misma asistencia en la sesión). |
| **Actor principal** | Sistema (incluido) |
| **Actores secundarios** | Base de datos (Supabase) |
| **Prioridad** | Alta |
| **Nivel** | Subfunción |
| **Frecuencia de uso** | En cada registro |
| **Requerimientos asociados** | REQ-NF01 |
| **Clases relacionadas** | Estudiante, Asistencia |
| **Casos de prueba relacionados** | CP-05 |

## Matriz de trazabilidad Requerimiento – Caso de uso

| **Requerimiento** | **Caso de uso** |
| ------------------------------------------- | ---------------------------------------------------- |
| REQ-F01 Registrar estudiantes | CU-01 |
| REQ-F02 Registrar asistencia | CU-02 |
| REQ-F03 Consultar historial | CU-03 |
| REQ-F04 Calcular porcentaje de asistencia | CU-04 |
| REQ-NF01 Integridad de datos | CU-05 (incluido en CU-01 y CU-02) |
| REQ-NF02 Disponibilidad en horas académicas | Todos (se cubre con la arquitectura y el despliegue) |

# DIAGRAMA DE CLASES

El diagrama de clases muestra la estructura del sistema. La clase ControlAsistencia concentra la lógica de negocio y contiene los dos módulos que se evaluarán con la complejidad ciclomática de McCabe: registrarAsistencia() y calcularPorcentaje().

*Figura 2. Diagrama de clases del SCA*

## Matriz de trazabilidad Requerimiento – Clase

| **Requerimiento** | **Clases asociadas** |
| ----------------- | --------------------------------------------------- |
| REQ-F01 | Administrador, Estudiante |
| REQ-F02 | Docente, SesionClase, Asistencia, ControlAsistencia |
| REQ-F03 | Asistencia, ControlAsistencia |
| REQ-F04 | Curso, Asistencia, ControlAsistencia |
| REQ-NF01 | Estudiante, Asistencia (validarDatos(), esValida()) |
| REQ-NF02 | Todas (despliegue del sistema) |

# DIAGRAMA ENTIDAD – RELACIÓN

El modelo de datos se representa con un diagrama entidad – relación en notación de Chen, dividido en dos figuras: la Figura 3 muestra las entidades, las relaciones (rombos) y sus cardinalidades, y la Figura 4 muestra los atributos de cada entidad (clave primaria, clave única, atributos compuestos y derivados). Administrador y Docente son especializaciones de Usuario, y la relación N:M inscrito entre Estudiante y Curso se implementa como la tabla inscripcion. La base de datos se implementa en PostgreSQL dentro de Supabase; las claves únicas y las restricciones cubren la integridad de datos (REQ-NF01).

*Figura 3. Diagrama E-R (notación Chen): entidades y relaciones*

*Figura 4. Diagrama E-R (notación Chen): atributos de las entidades*

## Matriz de trazabilidad Clase – Tabla

| **Clase** | **Tabla (PostgreSQL)** | **Requerimientos** |
| ------------------------------------- | ----------------------------------------------------- | ----------------------------------- |
| Usuario, Administrador, Docente | usuario (campo rol) | REQ-F01, REQ-F02 |
| Estudiante | estudiante | REQ-F01, REQ-NF01 |
| Curso | curso | REQ-F04 |
| SesionClase | sesion\_clase | REQ-F02 |
| Asistencia | asistencia | REQ-F02, REQ-F03, REQ-F04, REQ-NF01 |
| Relación Estudiante – Curso (\* a \*) | inscripcion | REQ-F03, REQ-F04 |
| ControlAsistencia | Sin tabla (lógica de negocio que consulta asistencia) | REQ-F02, REQ-F03, REQ-F04 |

# MATRIZ DE TRAZABILIDAD COMPLETA

La siguiente matriz relaciona cada requerimiento con su caso de uso, sus clases, sus tablas en la base de datos y su caso de prueba. Los casos de prueba se detallan en la sección de pruebas.

| **Requerimiento** | **Caso de uso** | **Clases** | **Tablas (BD)** | **Caso de prueba** |
| ----------------- | --------------- | --------------------------------------------------- | -------------------------------- | ------------------ |
| REQ-F01 | CU-01 | Administrador, Estudiante | usuario, estudiante | CP-01 |
| REQ-F02 | CU-02 | Docente, SesionClase, Asistencia, ControlAsistencia | sesion\_clase, asistencia | CP-02 |
| REQ-F03 | CU-03 | Asistencia, ControlAsistencia | asistencia, sesion\_clase | CP-03 |
| REQ-F04 | CU-04 | Curso, Asistencia, ControlAsistencia | curso, sesion\_clase, asistencia | CP-04 |
| REQ-NF01 | CU-05 | Estudiante, Asistencia | estudiante, asistencia | CP-05 |
