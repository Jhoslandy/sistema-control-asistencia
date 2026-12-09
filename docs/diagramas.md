# Diagramas del SCA en texto

Fuente: `../Informe del proyecto/Diagramas/*.drawio` (los PNG están en la misma carpeta).
Versiones vigentes: Diagrama_Casos_de_Uso, Diagrama_Clases, Diagrama_ER_Chen_Relaciones, Diagrama_ER_Chen_Atributos. Ignorar `*_v1` y `Diagrama_ER` (pata de gallo): son versiones viejas.

## Casos de uso
- Actores: Administrador, Docente.
- CU-01 Registrar estudiante (Administrador) «include» CU-05
- CU-02 Registrar asistencia (Docente) «include» CU-05
- CU-03 Consultar historial (Administrador, Docente)
- CU-04 Calcular porcentaje de asistencia (Docente) «extend» CU-03
- CU-05 Validar datos (incluido)

## Clases (UML)
- Usuario: -idUsuario:int, -nombre:String, -correo:String, -password:String, -rol:String; +autenticar():boolean, +cerrarSesion():void
- Administrador hereda de Usuario: -cargo:String; +registrarEstudiante(e:Estudiante):boolean, +registrarCurso(c:Curso):boolean
- Docente hereda de Usuario: -especialidad:String; +registrarAsistencia(s:SesionClase):void, +consultarHistorial(e:Estudiante):void, +crearSesion(c:Curso, fecha:Date):void
- Estudiante: -idEstudiante:int, -codigo:String, -nombres:String, -apellidos:String, -carrera:String; +validarDatos():boolean
- Curso: -idCurso:int, -sigla:String, -nombre:String, -porcentajeMinimo:double; +obtenerSesiones():List<SesionClase>
- SesionClase: -idSesion:int, -fecha:Date, -tema:String; +obtenerAsistencias():List<Asistencia>
- Asistencia: -idAsistencia:int, -fechaHora:DateTime, -estado:String (Presente, Ausente, Tardanza, Licencia); +esValida():boolean
- ControlAsistencia (lógica, McCabe): +registrarAsistencia(e, s, estado):boolean, +consultarHistorial(e, desde, hasta):List<Asistencia>, +calcularPorcentaje(e, c):double, +cumpleMinimo(e, c):boolean

Relaciones: Administrador gestiona 1–0..* Estudiante; Docente dicta 1–1..* Curso; Estudiante inscrito en *–* Curso; Curso tiene 1–1..* SesionClase; SesionClase registra 1–0..* Asistencia; Estudiante posee 1–0..* Asistencia; ControlAsistencia procesa Asistencia (dependencia).

## E-R (Chen) → tablas PostgreSQL
- usuario (idUsuario PK, correo UNIQUE, nombre, rol). Administrador (cargo) y Docente (especialidad) son especializaciones de usuario: se implementan con el campo `rol` en la tabla usuario.
- estudiante (idEstudiante PK, codigo UNIQUE, nombres, apellidos, carrera). nombreCompleto = nombres + apellidos (compuesto).
- curso (idCurso PK, sigla UNIQUE, nombre, porcentajeMinimo). Docente dicta curso 1:N → curso.docente_id FK.
- sesion_clase (idSesion PK, fecha, tema). Curso tiene sesiones 1:N → sesion_clase.curso_id FK. totalAsistentes es derivado (no se guarda).
- asistencia (idAsistencia PK, estado, fechaHora). FK a estudiante y a sesion_clase (1:N cada una). UNIQUE(estudiante, sesion). CHECK estado IN ('Presente','Ausente','Tardanza','Licencia').
- inscripcion: relación N:M Estudiante–Curso, con atributo fechaInscripcion. UNIQUE(estudiante, curso).
- Derivados: totalAsistentes = asistencias en estado Presente o Tardanza de la sesión; porcentajeAsistencia = (asistencias / total de sesiones) × 100.
