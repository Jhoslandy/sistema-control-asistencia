-- Migración: permisos del Docente (solo sus cursos, sesiones, inscritos y asistencias)
-- Pegar en Supabase > SQL Editor y ejecutar. No cambia tablas ni borra datos, solo políticas RLS.
-- El Administrador sigue viendo todo.

-- id_usuario del que inició sesión. Security definer (como rol_actual()) para que
-- ninguna política consulte la tabla usuario y no haya recursión.
create or replace function id_usuario_actual()
returns int language sql stable security definer set search_path = public as $$
  select id_usuario from usuario where auth_id = auth.uid();
$$;

-- curso: Docente solo los que dicta
drop policy if exists lectura_curso on curso;
create policy lectura_curso on curso for select to authenticated
  using (rol_actual() = 'Administrador' or docente_id = id_usuario_actual());

-- sesion_clase: Docente solo las de sus cursos
drop policy if exists lectura_sesion on sesion_clase;
create policy lectura_sesion on sesion_clase for select to authenticated
  using (
    rol_actual() = 'Administrador'
    or exists (select 1 from curso c where c.id_curso = sesion_clase.curso_id and c.docente_id = id_usuario_actual())
  );

-- inscripcion: Docente solo las de sus cursos
drop policy if exists lectura_inscripcion on inscripcion;
create policy lectura_inscripcion on inscripcion for select to authenticated
  using (
    rol_actual() = 'Administrador'
    or exists (select 1 from curso c where c.id_curso = inscripcion.curso_id and c.docente_id = id_usuario_actual())
  );

-- estudiante: Docente solo los inscritos en sus cursos
drop policy if exists lectura_estudiante on estudiante;
create policy lectura_estudiante on estudiante for select to authenticated
  using (
    rol_actual() = 'Administrador'
    or exists (
      select 1 from inscripcion i
      join curso c on c.id_curso = i.curso_id
      where i.estudiante_id = estudiante.id_estudiante and c.docente_id = id_usuario_actual()
    )
  );

-- asistencia: Docente solo las de sesiones de sus cursos
drop policy if exists lectura_asistencia on asistencia;
create policy lectura_asistencia on asistencia for select to authenticated
  using (
    rol_actual() = 'Administrador'
    or exists (
      select 1 from sesion_clase s
      join curso c on c.id_curso = s.curso_id
      where s.id_sesion = asistencia.sesion_id and c.docente_id = id_usuario_actual()
    )
  );

-- asistencia (insert): sesión de un curso propio y estudiante inscrito en ese curso
drop policy if exists docente_asistencia on asistencia;
create policy docente_asistencia on asistencia for insert to authenticated
  with check (
    rol_actual() = 'Docente'
    and exists (
      select 1 from sesion_clase s
      join curso c on c.id_curso = s.curso_id
      join inscripcion i on i.curso_id = c.id_curso
      where s.id_sesion = asistencia.sesion_id
        and c.docente_id = id_usuario_actual()
        and i.estudiante_id = asistencia.estudiante_id
    )
  );

-- sesion_clase (insert): solo el docente que dicta esa materia
drop policy if exists docente_sesion on sesion_clase;
create policy docente_sesion on sesion_clase for insert to authenticated
  with check (
    rol_actual() = 'Docente'
    and exists (select 1 from curso c where c.id_curso = sesion_clase.curso_id and c.docente_id = id_usuario_actual())
  );
