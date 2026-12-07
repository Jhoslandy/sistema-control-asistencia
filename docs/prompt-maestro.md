Lee CLAUDE.md, docs/diagramas.md y docs/informe.md. Vamos a construir el Sistema de Control de Asistencia exactamente como dice el informe, simple y listo para la defensa del jueves 10 a las 4 pm. Trabaja por fases. Al terminar cada fase, corre lo necesario para verificar que funciona, dime en máximo 3 líneas qué quedó y espera mi "sigue" antes de la siguiente.

Fase 1 – Base: crea el proyecto React + Vite con TypeScript en esta carpeta, instala @supabase/supabase-js, vitest y @vitest/coverage-v8, crea la estructura de carpetas del CLAUDE.md, .gitignore (con .env), .env.example y src/lib/supabase.ts. Inicializa git con un primer commit.

Fase 2 – Base de datos: escribe supabase/schema.sql con las tablas usuario, estudiante, curso, sesion_clase, inscripcion y asistencia (PK, FK, UNIQUE, CHECK de estado y porcentaje_minimo entre 0 y 100, UNIQUE(estudiante, sesión) en asistencia) y políticas RLS simples por rol. Agrega supabase/seed.sql con datos de prueba (1 admin, 1 docente, 1 curso, 5 estudiantes, 4 sesiones). Dime los pasos para pegarlo en el SQL Editor de Supabase y qué claves poner en .env.

Fase 3 – Lógica McCabe: implementa src/logic/controlAsistencia.ts con registrarAsistencia() y calcularPorcentaje() traduciendo el pseudocódigo del CLAUDE.md tal cual (marcas D1, D2…, un solo return), más cumpleMinimo(). Escribe en tests/ un test Vitest por cada camino independiente (5 y 4) y deja el reporte de cobertura al 100 % de ramas en esos dos módulos.

Fase 4 – Servicios y pantallas: login con Supabase Auth y las páginas Estudiantes (RF1), Registrar asistencia (RF2), Historial con filtro de fechas (RF3) y Porcentaje con cumple/no cumple (RF4), con validaciones de CU-05. Interfaz limpia y sencilla, sin librerías de UI extra.

Fase 5 – Pruebas de caja negra: tests Vitest para CP-01 a CP-05 con clases de equivalencia y valores límite, y genera docs/pruebas.md con las tablas de caja negra y, para cada módulo McCabe, diagrama de flujo, grafo de flujo con nodos numerados, V(G) por los 3 métodos, caminos y su caso de prueba, listo para pasar al Word.

Fase 6 – Demo: build de producción, instrucciones para publicar en Vercel y un guion corto de demo para la defensa.

Empieza por la Fase 1.
