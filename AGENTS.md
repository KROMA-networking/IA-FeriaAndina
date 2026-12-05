# Feria Andina · instrucciones para agentes de IA

## Stack
- Front: React 18 + TypeScript (modo estricto) + Redux Toolkit (carpeta /web). Estilos con CSS Modules.
- Back: Node + Express + PostgreSQL, librería `pg` (carpeta /api).
- Tests: Vitest. Supertest para endpoints (/api) y Testing Library para componentes (/web).

## Comandos
- Instalar dependencias: npm install
- Correr tests: npm test
- Revisar estilo: npm run lint

## Reglas
- TypeScript estricto: no usar `any`.
- Nombres de variables, funciones y componentes en español (`producto`, `pedido`, `cooperativa`).
- Validar los parámetros en la ruta antes de llamar al servicio.
- SQL siempre con parámetros (`$1`, `$2`); nunca `${}` ni concatenación. Los nombres de columna se eligen de una lista fija.
- Los errores 500 devuelven un mensaje genérico; el detalle va al log, nunca al cliente.
- Todo cambio va con sus tests, incluidos los casos de error y los límites.
- Dependencias nuevas solo si la consigna o el equipo lo justifican, y se anotan en la bitácora.
- Commits con Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`).

## Estructura de la API
Rutas, validaciones, controladores y servicios en `api/src/`. La documentación de cada endpoint va en `docs/`.

## Skills disponibles
Están en `.agents/skills/`: `nuevo-endpoint`, `debug-error` y `refactor-seguro`.

## No hacer
- No leer ni modificar archivos `.env`.
- No cambiar la estructura de carpetas sin acordarlo.
- No ajustar los tests para que pasen: si un test falla, se revisa el código.
