-- Datos de prueba del SCA: 1 admin, 1 docente, 1 curso, 5 estudiantes, 4 sesiones.
-- Ejecutar después de schema.sql. Reemplazar CORREO_ADMIN y CORREO_DOCENTE
-- por los mismos correos que se crean en Authentication > Users.

insert into usuario (nombre, correo, rol, cargo, especialidad) values
  ('Administrador SCA', 'CORREO_ADMIN',   'Administrador', 'Encargado de kardex', null),
  ('Docente SCA',       'CORREO_DOCENTE', 'Docente',       null, 'Ingeniería de Software');

-- Si los usuarios ya existían en Auth, se enlazan aquí
update usuario u set auth_id = a.id from auth.users a where a.email = u.correo;

insert into curso (sigla, nombre, porcentaje_minimo, docente_id)
select 'INF-382', 'Ingeniería de Software III', 80, id_usuario
from usuario where rol = 'Docente';

insert into estudiante (codigo, nombres, apellidos, carrera) values
  ('1001', 'Ana',    'Quispe Mamani',  'Informática'),
  ('1002', 'Bruno',  'Choque Flores',  'Informática'),
  ('1003', 'Carla',  'Condori Rojas',  'Informática'),
  ('1004', 'Diego',  'Limachi Vargas', 'Informática'),
  ('1005', 'Elena',  'Ticona Huanca',  'Informática');

insert into inscripcion (estudiante_id, curso_id)
select e.id_estudiante, c.id_curso
from estudiante e cross join curso c
where c.sigla = 'INF-382';

insert into sesion_clase (curso_id, fecha, tema)
select c.id_curso, s.fecha, s.tema
from curso c,
  (values
    (date '2026-11-16', 'Requerimientos y casos de uso'),
    (date '2026-11-23', 'Diagrama de clases y trazabilidad'),
    (date '2026-11-30', 'Pruebas de caja negra'),
    (date '2026-12-07', 'Pruebas de caja blanca y McCabe')
  ) as s (fecha, tema)
where c.sigla = 'INF-382';
