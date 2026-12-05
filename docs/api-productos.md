# API · Productos

Documentación del endpoint para consultar los productos pertenecientes a una cooperativa.

## `GET /productos`

Lista los productos de una cooperativa ordenados por `id` ascendente y paginados de a 20 registros.

### Parámetros de consulta (Query Params)

| Parámetro | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `cooperativaId` | entero | Sí | Identificador de la cooperativa. Debe ser un entero positivo (`>= 1`). |
| `pagina` | entero | No | Número de página a consultar. Debe ser un entero `>= 1`. Valor por defecto: `1`. |

### Paginación

- Tamaño fijo de página: **20** productos (`LIMIT 20`).
- Desplazamiento calculado como `(pagina - 1) * 20` (`OFFSET`).

### Respuestas

#### `200 OK`

Devuelve un arreglo JSON con los campos `id`, `nombre`, `precio` y `stock` de cada producto encontrado (o `[]` si no hay resultados para esa página).

```json
[
  {
    "id": 1,
    "nombre": "Quinoa orgánica 500g",
    "precio": 2500,
    "stock": 12
  },
  {
    "id": 2,
    "nombre": "Miel de altura 250g",
    "precio": 3200,
    "stock": 8
  }
]
```

#### `400 Bad Request`

Se devuelve cuando falta `cooperativaId`, o cuando `cooperativaId` o `pagina` no cumplen las validaciones de entero positivo.

```json
{
  "error": "cooperativaId es obligatorio y debe ser un entero positivo"
}
```

```json
{
  "error": "pagina debe ser un entero mayor o igual a 1"
}
```

#### `500 Internal Server Error`

Se devuelve ante errores inesperados del servidor o de la base de datos. El detalle técnico se registra únicamente en los logs del servidor y nunca se envía al cliente.

```json
{
  "error": "Error interno del servidor"
}
```

### Implementación y pruebas

- Ruta: `api/src/rutas/productos.routes.ts`
- Validación: `api/src/validaciones/productos.validaciones.ts`
- Controlador: `api/src/controladores/productos.controller.ts`
- Servicio: `api/src/servicios/productos.service.ts`
- Tests: `api/src/rutas/productos.routes.test.ts` (se ejecutan con `npm test` dentro de `api/`, mockeando la conexión `pg`).
