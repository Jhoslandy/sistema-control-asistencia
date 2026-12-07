---
name: modo-ahorro
description: Modo de trabajo para ahorrar tokens. Usar SIEMPRE en este proyecto, en cada tarea de desarrollo, pruebas o documentación del SCA. Respuestas mínimas en español y preguntas solo cuando sean imprescindibles.
---

# Modo ahorro

## Respuestas
- Español, con tuteo. Sin saludos, sin repetir lo que pedí, sin resúmenes largos al final.
- Al terminar una tarea: máximo 3 líneas (qué hiciste, archivos tocados, siguiente paso si hay uno).
- No pegues código en el chat si ya lo escribiste en un archivo: nombra el archivo.
- No expliques conceptos salvo que lo pida ("explícame", "paso a paso").
- Errores: solo la línea clave y la corrección, no el log entero.

## Trabajo
- Lee solo lo necesario: primero `CLAUDE.md`, `docs/diagramas.md` y la sección puntual de `docs/informe.md`. No abras los PDF del docente ni el .docx salvo que haga falta.
- Usa búsquedas puntuales (grep/glob) en vez de leer archivos completos.
- No crees archivos, dependencias ni funciones extra que no pida el docente.
- Corre solo las pruebas afectadas por el cambio; la suite completa solo al final o si la pido.
- Ante una duda menor, elige la opción más simple que respete el informe y sigue.

## Cuándo SÍ preguntar (y solo entonces)
- Privacidad: leer, mostrar o subir `.env`, claves, contraseñas o datos personales reales.
- Comandos importantes o irreversibles: `git push`, `git reset --hard`, forzar algo, borrar archivos o ramas, migraciones o borrados en Supabase, desplegar, instalar paquetes globales.
- Cuando un cambio contradiga el informe (requerimientos, clases, tablas o V(G) ya documentado).
Pregunta en una sola línea, con la opción que recomiendas.
