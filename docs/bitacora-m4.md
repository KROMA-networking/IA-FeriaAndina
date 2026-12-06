# Bitácora M4 · Calidad antes del deploy

## Tests
- Regla elegida: descuento mayorista de `POST /pedidos` (desde 10 unidades, 10 %), junto con
  las validaciones del body y el control de stock del mismo endpoint. Es la regla del
  reporte de Rosa (el pedido de 10 ponchos sin descuento).
- Casos borde de la IA (✅ validados / ❌ descartados / ➕ sumados por mí):

**Función de descuento**
- ✅ 1×1000, 9, 10 y 11 unidades: son los límites de la regla; el 10 es el que habría
  detectado el error de `>` en lugar de `>=`.
- ✅ Redondeo del 10 % hacia abajo (1×14), en .5 (15×11) y hacia arriba (16×11).
- ✅ 99999×13 (descuento + total = subtotal) y precio 0 (el CHECK de la base lo permite).
- ❌ «Redondeo hacia abajo con precio 14×10»: estaba mal armado, 10 % de 140 es 14 exacto.
- ❌ precio 1×10: redundante con 1000×10.
- ❌ Entradas inválidas en la función (negativos, 0, decimales): esa validación vive en la
  capa de validaciones; la función recibe datos ya validados.

**Validaciones del body**
- ✅ JSON malformado, body que no es objeto, falta de cada campo, `null`, 0, negativos,
  decimales, número como texto (`"10"`), booleanos/arrays y campos extra (el servidor
  calcula `descuento` y `total`, no confía en el cliente).
- ✅ Entero fuera del rango de `INTEGER` de PostgreSQL (2147483648).
- ❌ «Body vacío» como caso aparte: ya queda cubierto por «falta cada campo».

**Stock y transacción**
- ✅ Producto inexistente (404), producto de otra cooperativa (404), stock 0 (409),
  cantidad = stock + 1 (409), agotar el stock exacto (201), secuencia 7-4-3 y concurrencia
  (dos pedidos simultáneos que no pueden dejar el stock negativo).
- ❌ cooperativaId inexistente: pasa por el mismo código que el producto inexistente.
- ❌ Agotar el stock con descuento: redundante con los dos casos de stock exacto.
- ❌ Fallo a mitad de la transacción (ROLLBACK): no lo probé; requeriría inyectar un
  cliente falso y cambiar la firma de la función solo para ese test; lo dejé fuera de alcance.

**Casos que agregué yo (la IA no los propuso)**
- ➕ Cantidad 9 y 10 pasando por HTTP: que el endpoint realmente devuelva el descuento.
- ➕ Que el pedido válido deje en la base la fila correcta y descuente el stock.
- ➕ Petición sin `Content-Type: application/json`: tiene que dar 400, no 500.

**Resultado**
- Los tests de integración usan la base PostgreSQL real `feria_andina_test` (sin simular
  `pg`) y se saltean solos si `PGDATABASE` no termina en `_test`, para no tocar la base de la demo.
- Primera corrida: 61 de 64 pasaron. Fallaron los tres casos de `2147483648`:
  `cooperativaId` y `productoId` devolvían 500 (la base rechazaba el valor) y `cantidad`
  devolvía 409. Esperaba 400 en los tres.
- Causa: la validación aceptaba cualquier entero seguro de JavaScript, pero la columna es
  `INTEGER` de PostgreSQL (máximo 2147483647).
- Corrección (commit `bf4b839`): constante con nombre `MAX_ENTERO_POSTGRES` y rechazo
  con 400 si se supera. Después del fix: 64 de 64 pasan.
- Decisión sobre el redondeo: evalué cambiar `Math.round(subtotal * 0.1)` por
  `Math.round(subtotal / 10)` por si había errores de decimales. Lo comprobé con un script
  y da el mismo resultado, así que no cambié nada.
- Qué mostró la cobertura: 93,9 % de líneas y 93,2 % de ramas (comando, dentro de `api/`:
  `npx vitest run --coverage --coverage.include="src/**/*.ts"`). No estaba probado:
  - `server.ts` (líneas 1-8): el arranque del servidor con `app.listen`. Los tests usan
    `app` directamente y no levantan el puerto; no es lógica de negocio.
  - `pedidos.controller.ts` (líneas 34-35): el `catch` que llama a `next(err)`, es decir,
    el camino del 500 inesperado.
  - `pedidos.service.ts` (líneas 116-121): el `catch` con el `ROLLBACK` cuando falla algo
    a mitad de la transacción. No lo probé a propósito (ver arriba).
  - `pedidos.service.ts` (líneas 79-81): la segunda verificación de stock después del
    `UPDATE`. Es inalcanzable: la fila ya está bloqueada con `FOR UPDATE` y el stock se
    comprobó antes, así que esa rama nunca se ejecuta.
  Lectura: `productos.validaciones.ts` tiene 100 % de cobertura y aun así acepta
  `cooperativaId` fuera del rango de INTEGER [confirmar en el navegador]. La cobertura
  mide qué líneas se ejecutan, no qué casos se probaron.
- Dependencia nueva: `@vitest/coverage-v8` (devDependency, misma versión que Vitest),
  necesaria para medir cobertura según la consigna.

```text
----------------------------|---------|----------|---------|---------|-------------------
File                        | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------------|---------|----------|---------|---------|-------------------
All files                   |   93.86 |    93.22 |    90.9 |   93.86 |
 src                        |      76 |    85.71 |      50 |      76 |
  app.ts                    |     100 |      100 |     100 |     100 |
  server.ts                 |       0 |        0 |       0 |       0 | 1-8
 src/controladores          |      95 |    88.88 |     100 |      95 |
  pedidos.controller.ts     |    92.3 |    83.33 |     100 |    92.3 | 34-35
  productos.controller.ts   |     100 |      100 |     100 |     100 |
 src/rutas                  |     100 |      100 |     100 |     100 |
  pedidos.routes.ts         |     100 |      100 |     100 |     100 |
  productos.routes.ts       |     100 |      100 |     100 |     100 |
 src/servicios              |   91.66 |    84.61 |     100 |   91.66 |
  db.ts                     |     100 |      100 |     100 |     100 |
  descuentos.ts             |     100 |      100 |     100 |     100 |
  pedidos.service.ts        |   86.66 |       75 |     100 |   86.66 | 79-81,116-121
  productos.service.ts      |     100 |      100 |     100 |     100 |
 src/validaciones           |     100 |      100 |     100 |     100 |
  pedidos.validaciones.ts   |     100 |      100 |     100 |     100 |
  productos.validaciones.ts |     100 |      100 |     100 |     100 |
----------------------------|---------|----------|---------|---------|-------------------
```

## Refactors
Diagnóstico de la IA sobre `api/src/servicios/pedidos.service.ts` (sin cambios de código):

| Smell de la IA | Veredicto | Motivo |
|---|---|---|
| `ROLLBACK` repetido 4 veces | 🟢 el smell / 🟡 el refactor | La repetición es real, pero su solución (un helper que hace `COMMIT` solo si `estado === 'creado'`) mezcla infraestructura con una regla de negocio. Lo dejé para más adelante |
| Función larga (`crearPedido`, ~90 líneas) | 🟢 | Mezcla conexión, transacción, tres consultas SQL y reglas de negocio. Riesgo bajo si se mantiene el orden del SQL |
| Validación de stock duplicada / rama inalcanzable | 🟡 | La rama es inalcanzable, pero quitarla dejando `AND stock >= $1` en el `UPDATE` haría que un `UPDATE` sin filas pasara en silencio y se insertara el pedido sin descontar stock. La IA lo marcó «riesgo bajo» y no lo es. Lo descarté |
| Acoplamiento al `pool` global | 🟡 | Es cierto, pero cambiar la firma de la función solo para poder testearla agrega más complejidad de la necesaria ahora |
| `creadoEn: string` pero `pg` devuelve `Date` | 🟢 | Hallazgo real: la interfaz miente sobre el tipo en memoria; en el JSON sale igual, por eso los tests no lo notan |

| Smell | Archivo | Commit |
|---|---|---|
| Función larga (`crearPedido`, ~90 líneas) | `api/src/servicios/pedidos.service.ts` | `267e994` |
| Tipo que no coincide con el valor real (`creadoEn`) | `api/src/servicios/pedidos.service.ts` | `dceac71` |

- Refactor 1: extraje `bloquearProductoParaPedido`, `descontarStockProducto` e
  `insertarPedido`; `crearPedido` quedó como orquestador de la transacción. Los 64 tests
  (incluidos los 42 de integración) pasaron antes y después. Observación: los tres
  parámetros numéricos de `descontarStockProducto` van en distinto orden que en
  `bloquearProductoParaPedido` y es fácil mezclarlos; lo acepté pero lo anoto.
- Refactor 2: en lugar de convertir el valor con `.toISOString()` como proponía la IA,
  corregí el tipo a `Date`, que es lo que devuelve `pg`. Es un cambio de una línea que no
  altera el JSON de salida. Los 64 tests siguieron en verde.

  
## Code review (PR: link)
| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
- Mi observación: (completar)

## Seguridad
- npm audit: (completar)
- Vulnerabilidad corregida: (completar) (categoría OWASP: …)
- Test que lo demuestra: (completar)