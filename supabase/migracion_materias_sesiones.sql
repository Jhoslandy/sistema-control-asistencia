-- Migración: materias (Administrador) y sesiones de clase (Docente dueño de la materia)
-- Pegar en Supabase > SQL Editor y ejecutar. No cambia tablas, solo políticas RLS.

-- curso: insertar/editar solo Administrador (se reafirma la política del esquema)
drop policy if exists admin_curso on curso;
create policy admin_curso on curso for all to authenticated
  using (rol_actual() = 'Administrador') with check (rol_actual() = 'Administrador');

-- sesion_clase: insertar solo el docente que dicta esa materia
drop policy if exists docente_sesion on sesion_clase;
create policy docente_sesion on sesion_clase for insert to authenticated
  with check (
    rol_actual() = 'Docente'
    and exists (
      select 1 from curso c
      join usuario u on u.id_usuario = c.docente_id
      where c.id_curso = sesion_clase.curso_id and u.auth_id = auth.uid()
    )
  );
