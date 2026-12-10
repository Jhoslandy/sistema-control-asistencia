# Sistema de Control de Asistencia (SCA)

Proyecto de Ingeniería de Software III (INF-382), UMSA, gestión 2/2026.

El administrador registra estudiantes y materias. El docente registra la asistencia por sesión (Presente, Ausente, Tardanza o Licencia), consulta el historial por estudiante o curso y ve el porcentaje de asistencia frente al mínimo de cada curso.

## Stack

- React + Vite + TypeScript (vista y lógica)
- Supabase / PostgreSQL (datos, Auth y RLS por rol)
- Vitest + @vitest/coverage-v8 (pruebas)

## Correr en local

```bash
npm install
cp .env.example .env   # completar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
npm run dev
```

Base de datos: ejecutar en el SQL Editor de Supabase `supabase/schema.sql`, `supabase/seed.sql` y después las migraciones `supabase/migracion_*.sql`.

## Pruebas

```bash
npx vitest run              # caja negra (CP-01 a CP-05) y caja blanca (McCabe)
npx vitest run --coverage   # reporte de cobertura en coverage/
```

## Despliegue

Frontend en Vercel: https://sistema-control-asistencia-nine.vercel.app
