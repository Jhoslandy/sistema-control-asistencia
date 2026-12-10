-- Migración: CI solo numérico (4 a 9 dígitos) y validación de licencias por el Docente
-- Pegar en Supabase > SQL Editor y ejecutar. No cambia tablas ni columnas: solo un CHECK y una política RLS.

-- 1) Verificación previa: debe devolver 0 filas (códigos que NO cumplen la regla)
select id_estudiante, codigo from estudiante where codigo !~ '^[0-9]{4,9}$';

-- 2) CHECK en estudiante.codigo (misma regla que el formulario: /^[0-9]{4,9}$/)
alter table estudiante drop constraint if exists estudiante_codigo_ci;
alter table estudiante add constraint estudiante_codigo_ci check (codigo ~ '^[0-9]{4,9}$');

-- 3) asistencia (update): el Docente solo cambia el estado, solo en sesiones de sus cursos
--    y solo de 'Licencia' a 'Presente' o 'Ausente'
revoke update on asistencia from authenticated;
grant update (estado) on asistencia to authenticated;

drop policy if exists docente_valida_licencia on asistencia;
create policy docente_valida_licencia on asistencia for update to authenticated
  using (
    rol_actual() = 'Docente'
    and estado = 'Licencia'
    and exists (
      select 1 from sesion_clase s
      join curso c on c.id_curso = s.curso_id
      where s.id_sesion = asistencia.sesion_id and c.docente_id = id_usuario_actual()
    )
  )
  with check (
    rol_actual() = 'Docente'
    and estado in ('Presente', 'Ausente')
    and exists (
      select 1 from sesion_clase s
      join curso c on c.id_curso = s.curso_id
      where s.id_sesion = asistencia.sesion_id and c.docente_id = id_usuario_actual()
    )
  );
