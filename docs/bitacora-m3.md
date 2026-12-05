# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Antigravity IDE, con el modelo Gemini 4 Hydrogen High (el que figura en el selector del panel del agente).
Antes de pedirle código copié a este repositorio el `AGENTS.md` y las tres skills de la biblioteca del M2
(`nuevo-endpoint`, `debug-error`, `refactor-seguro`) en `.agents/skills/`, y adapté el `AGENTS.md`
(stack, reglas de SQL y errores, comandos, y una regla de dependencias que no choque con la consigna).

Trabajé en la rama `modulo3-catalogo` con tres prompts: uno para el endpoint (código, tests y documentación juntos),
uno para ajustes del endpoint, y uno para el front. Para el SQL pedí un script aparte. En cada paso revisé el resultado
con la lista del manual antes de aceptarlo y de hacer el commit.

## Decisiones sobre el código de la IA

### 1. Endpoint GET /productos en capas, con SQL parametrizado
- Decisión: 🟢 aceptar
- Por qué: cumple lo que pide la consigna. El SQL usa `$1`, `$2` y `$3` con un array de valores, sin nada pegado
  en el texto; trae solo `id, nombre, precio, stock` (sin `SELECT *`); la validación está en la ruta, antes de llamar al servicio,
  y responde 400 con `{ error }`; y el 500 es genérico: el detalle va al log del servidor y no llega al cliente.
  Además separa ruta, validación, controlador y servicio, como dice `AGENTS.md`.
- Qué cambié: nada del código en este punto. Lo revisé con la lista (SQL, validaciones, códigos HTTP, tests)
  y verifiqué que los tests se apoyan en un mock de `pg`, sin depender de una base real.

### 2. El endpoint no tenía forma de arrancar y repetía el parseo
- Decisión: 🟡 ajustar
- Por qué: la IA dejó `crearApp()` pero nada que llamara a `listen`, y `build` con `noEmit` no generaba nada, así que
  el front no podía consumir la API (y sin consumir el endpoint la rúbrica lo pone en nivel inicial). Además el controlador
  volvía a hacer `Number()` sobre valores que el validador ya había comprobado, y `app.ts` tenía `express.json()` para un GET.
- Qué cambié: con un segundo prompt pedí `server.ts` con `listen` (puerto de `PORT`, 3000 por defecto) y los scripts `dev` y `start`;
  que el validador guarde `cooperativaId` y `pagina` ya numéricos en `res.locals` y que el controlador los lea de ahí;
  sacar `express.json()`; y un test para `cooperativaId` repetido (array) que devuelva 400. Quedaron 13 tests, el typecheck y el build sin errores.

### 3. La IA reconfiguró `tsconfig.json` de la API sin que se lo pidiera
- Decisión: 🟢 aceptar, con reservas
- Por qué: para poder correr el servidor con Node cambió el módulo a `NodeNext`, sacó `noEmit` y puso extensiones `.ts`
  en todos los imports (también en los tests). No lo pedí, pero lo acepté porque el servidor arranca, pasan los 13 tests, el
  typecheck y el build, y no cambia el comportamiento del endpoint. La reserva es que es un cambio de configuración grande
  para una tarea chica y conviene que el equipo lo sepa.
- Qué cambié: no modifiqué el código. Verifiqué `npm run dev`, `typecheck` y `build`, y anoté una regla para `AGENTS.md`
  (no tocar configuración sin avisar).

### 4. Esquema SQL y datos de prueba
- Decisión: 🟢 aceptar, después de revisar el contenido
- Por qué: antes de ejecutar los scripts en mi PostgreSQL los leí completos. No tienen `DROP`, `DELETE` ni `TRUNCATE`,
  usan `CREATE ... IF NOT EXISTS` y una transacción (`BEGIN`/`COMMIT`). Tienen 26 productos para la cooperativa 1 (para probar
  la paginación de a 20), 4 para la 2, y productos con `stock = 0` para probar «Sin stock». Los ejecuté en una base nueva
  (`feria_andina`) para no mezclarlos con otros proyectos.
- Qué cambié: nada en los scripts. Decisión mía en el prompt: precio como entero en pesos, para que `pg` lo devuelva como número
  y no como texto (con `NUMERIC` llegaría como string).

### 5. Documentación del endpoint (`docs/api-productos.md`)
- Decisión: 🟡 ajustar
- Por qué: documentaba bien parámetros, paginación y respuestas 200/400/500, pero no decía cómo probarlo y no aclaraba que
  `precio` es un entero en pesos.
- Qué cambié: agregué la sección «Cómo probarlo localmente» (crear la base, cargar los SQL, variables `PG...` sin guardarlas
  en el repo, levantar el servidor y una URL de ejemplo) y la nota sobre el precio y las páginas fuera de rango.

### 6. Catálogo en el front (slice, hooks tipados y componentes)
- Decisión: 🟢 aceptar, con observaciones
- Por qué: el slice `catalogo` usa `createAsyncThunk` y maneja `inactivo / cargando / exito / error`; los datos viven en Redux
  y no en `useState`; `Catalogo` y `TarjetaProducto` usan `useAppSelector` y `useAppDispatch`; la lista usa `key={producto.id}`;
  el `useEffect` tiene `[dispatch, cooperativaId, pagina]`; no hay `any`; el precio sale con `Intl.NumberFormat('es-AR')` y el
  stock 0 muestra «Sin stock». Las dependencias son solo las que listé (Vite 6, Vitest 3, Testing Library, jsdom). La IA agregó,
  sin pedirlo, `Catalogo.test.tsx` (4 tests); lo acepté porque suma cobertura.
- Qué cambié / qué noté: no modifiqué el código. Lo probé en el navegador contra la API y la base reales: 20 tarjetas con los precios
  en pesos, y «Sin stock» en rojo en la Miel de cardón. Observaciones: la pantalla muestra solo la página 1 (no hay botones para
  pasar de página), y el `li` usa `display: contents`, que en algunos navegadores puede perder la semántica de lista.

## Decisiones propias y problemas de entorno
- Dependencias que sumé por la consigna: `supertest` (tests del endpoint) y Testing Library con `jsdom` (tests de la tarjeta).
- Usé Vitest 3 y Vite 6 y evité las versiones nuevas que usan Rolldown, porque en el M1 Windows bloqueó ese binario.
- Conexión a PostgreSQL: la API falló dos veces antes de funcionar. Primero porque no había `PGPASSWORD`
  (`client password must be a string`), y después porque cargué las variables en una terminal distinta de la que corría el servidor
  (`password falló para el usuario postgres`). Lo resolví cerrando las terminales y levantando el servidor en la misma ventana
  donde cargué las variables. La contraseña no se guarda en ningún archivo del repo.
- En los dos casos la API respondió al navegador con el 500 genérico y el detalle quedó solo en la consola del servidor.

## Prueba de los tests

### Prueba A · API
Rompí a propósito `parsearEnteroPositivo` en `productos.validaciones.ts` para que devuelva `Number(valor)` sin validar nada.
Fallaron 10 de 13 tests: todos los de 400 (`cooperativaId` faltante, `0`, `-1`, `abc`, `1.5`, repetido, y `pagina` `0`, `-2`, `dos`, `1.5`),
todos con `expected 500 to be 400`: sin la validación el valor inválido llegó al servicio y el mock devolvió `undefined`.
Pasaron los 3 que no dependen de la validación (200 con página por defecto, `OFFSET` y 500 genérico).
Mi primer intento fue comentar el cuerpo de la función, pero dejé las llaves desbalanceadas y el archivo ni compilaba
(`Unexpected "}"`): no probaba nada y lo descarté. Restauré con `git checkout` y volvieron los 13 tests en verde.

### Prueba B · Front
En `TarjetaProducto.tsx` cambié `producto.stock === 0` por `producto.stock < 0`. Fallaron 2 de 6 tests:
`TarjetaProducto > muestra "Sin stock" cuando el stock es 0` y `Catalogo > muestra "Cargando..." y luego la lista de productos`
(también verifica «Sin stock»), ambos con `Unable to find an element with the text: Sin stock`; el DOM mostraba `Stock: 0`.
Los otros 4 siguieron pasando. Restauré con `git checkout` y volvieron los 6 tests en verde.

## Lo que sumaría al AGENTS.md
- No modificar archivos de configuración (`tsconfig.json`, scripts de `package.json`) sin avisar y explicar el motivo.
- Indicar el directorio de cada comando (`npm --prefix api` o `npm --prefix web`).
- Los tests de validación deben comprobar el código HTTP y el mensaje del error, e incluir casos límite (valores repetidos, `0`, negativos y texto).
- Nunca guardar contraseñas en el repo: la conexión a la base se configura con variables de entorno `PG...`.
- Toda lista paginada del front debe permitir cambiar de página.