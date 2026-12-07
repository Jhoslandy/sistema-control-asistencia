-- Sistema de Control de Asistencia (SCA) - Esquema PostgreSQL / Supabase
-- Tablas: usuario, estudiante, curso, sesion_clase, inscripcion, asistencia
-- REQ-NF01 Integridad: PK, FK, UNIQUE, CHECK y RLS por rol.

-- =========================================================
-- Tablas
-- =========================================================

-- Usuario (Administrador y Docente se distinguen por el campo rol).
-- La contraseña la gestiona Supabase Auth (auth.users); auth_id enlaza ambas.
create table usuario (
  id_usuario   int generated always as identity primary key,
  auth_id      uuid unique references auth.users (id) on delete set null,
  nombre       varchar(100) not null check (length(trim(nombre)) > 0),
  correo       varchar(120) not null unique,
  rol          varchar(20)  not null check (rol in ('Administrador', 'Docente')),
  cargo        varchar(60),
  especialidad varchar(60)
);

create table estudiante (
  id_estudiante int generated always as identity primary key,
  codigo        varchar(20)  not null unique check (length(trim(codigo)) > 0),
  nombres       varchar(80)  not null check (length(trim(nombres)) > 0),
  apellidos     varchar(80)  not null check (length(trim(apellidos)) > 0),
  carrera       varchar(80)  not null check (length(trim(carrera)) > 0)
);

create table curso (
  id_curso          int generated always as identity primary key,
  sigla             varchar(20)  not null unique,
  nombre            varchar(100) not null,
  porcentaje_minimo numeric(5,2) not null check (porcentaje_minimo between 0 and 100),
  docente_id        int not null references usuario (id_usuario)
);

create table sesion_clase (
  id_sesion int generated always as identity primary key,
  curso_id  int  not null references curso (id_curso) on delete cascade,
  fecha     date not null,
  tema      varchar(150) not null
);

create table inscripcion (
  id_inscripcion    int generated always as identity primary key,
  estudiante_id     int  not null references estudiante (id_estudiante) on delete cascade,
  curso_id          int  not null references curso (id_curso) on delete cascade,
  fecha_inscripcion date not null default current_date,
  unique (estudiante_id, curso_id)
);

create table asistencia (
  id_asistencia int generated always as identity primary key,
  estudiante_id int not null references estudiante (id_estudiante) on delete cascade,
  sesion_id     int not null references sesion_clase (id_sesion) on delete cascade,
  estado        varchar(10) not null check (estado in ('Presente', 'Ausente', 'Tardanza', 'Licencia')),
  fecha_hora    timestamptz not null default now(),
  unique (estudiante_id, sesion_id)
);

-- =========================================================
-- Enlace automático entre Supabase Auth y la tabla usuario (por correo)
-- =========================================================
create or replace function vincular_usuario()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update usuario set auth_id = new.id where correo = new.email;
  return new;
end;
$$;

create trigger al_crear_usuario_auth
after insert on auth.users
for each row execute function vincular_usuario();

-- Rol del usuario que inició sesión
create or replace function rol_actual()
returns varchar language sql stable security definer set search_path = public as $$
  select rol from usuario where auth_id = auth.uid();
$$;

-- =========================================================
-- Permisos y RLS por rol
-- =========================================================
grant select, insert, update, delete on all tables in schema public to authenticated;

alter table usuario      enable row level security;
alter table estudiante   enable row level security;
alter table curso        enable row level security;
alter table sesion_clase enable row level security;
alter table inscripcion  enable row level security;
alter table asistencia   enable row level security;

-- Lectura: cualquier usuario autenticado del sistema (Administrador o Docente)
create policy lectura_usuario      on usuario      for select to authenticated using (rol_actual() is not null);
create policy lectura_estudiante   on estudiante   for select to authenticated using (rol_actual() is not null);
create policy lectura_curso        on curso        for select to authenticated using (rol_actual() is not null);
create policy lectura_sesion       on sesion_clase for select to authenticated using (rol_actual() is not null);
create policy lectura_inscripcion  on inscripcion  for select to authenticated using (rol_actual() is not null);
create policy lectura_asistencia   on asistencia   for select to authenticated using (rol_actual() is not null);

-- Administrador: registra estudiantes, cursos e inscripciones (CU-01)
create policy admin_estudiante  on estudiante  for all to authenticated
  using (rol_actual() = 'Administrador') with check (rol_actual() = 'Administrador');
create policy admin_curso       on curso       for all to authenticated
  using (rol_actual() = 'Administrador') with check (rol_actual() = 'Administrador');
create policy admin_inscripcion on inscripcion for all to authenticated
  using (rol_actual() = 'Administrador') with check (rol_actual() = 'Administrador');

-- Docente: registra sesiones y asistencia (CU-02)
create policy docente_sesion     on sesion_clase for insert to authenticated
  with check (rol_actual() = 'Docente');
create policy docente_asistencia on asistencia   for insert to authenticated
  with check (rol_actual() = 'Docente');
