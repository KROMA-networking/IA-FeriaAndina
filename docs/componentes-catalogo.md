# Componentes · Catálogo

Documentación del módulo de catálogo en `web/`, implementado con React 18, TypeScript estricto, Redux Toolkit y CSS Modules.

## Store y hooks (`web/src/almacen/`)

- `crearAlmacen(estadoInicial?)` y `store` (`web/src/almacen/store.ts`): configuran el store de Redux Toolkit con el reducer `catalogo`.
- `useAppDispatch` y `useAppSelector` (`web/src/almacen/hooks.ts`): hooks tipados con `DespachoApp` y `EstadoRaiz`.

## Slice `catalogo` (`web/src/catalogo/catalogoSlice.ts`)

### Estado (`EstadoCatalogo`)

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `productos` | `Producto[]` | Arreglo de `{ id, nombre, precio, stock }` recibidos desde la API. |
| `estado` | `'inactivo' \| 'cargando' \| 'exito' \| 'error'` | Estado actual de la petición asíncrona. |
| `error` | `string \| null` | Mensaje de error devuelto por la API o de conexión cuando falla la carga. |

### Thunk `cargarProductos`

- Parámetros: `{ cooperativaId: number; pagina?: number }`.
- Realiza un `GET` a la ruta relativa `/productos?cooperativaId=...` (y `pagina=...` si se especifica). En desarrollo, Vite redirige `/productos` a `http://localhost:3000` mediante el proxy configurado en `web/vite.config.ts`.
- Transiciones en `extraReducers`:
  - `pending`: `estado = 'cargando'`, `error = null`.
  - `fulfilled`: `estado = 'exito'`, `productos = payload`.
  - `rejected`: `estado = 'error'`, `error` con el mensaje rechazado.

## Componente `Catalogo` (`web/src/catalogo/Catalogo.tsx`)

### Props

| Prop | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `cooperativaId` | `number` | Sí | Identificador de la cooperativa cuyos productos se muestran. |
| `pagina` | `number` | No | Página opcional pasada al thunk `cargarProductos`. |

### Comportamiento

- Usa `useAppDispatch` y `useAppSelector`.
- Dispara `cargarProductos({ cooperativaId, pagina })` en un `useEffect` con dependencias `[dispatch, cooperativaId, pagina]`.
- Renderiza de forma accesible:
  - Estado `inactivo` / `cargando`: `<p role="status" aria-live="polite">Cargando...</p>`.
  - Estado `error`: `<p role="alert">{error}</p>`.
  - Estado `exito` sin productos: mensaje informativo con `role="status"`.
  - Estado `exito` con productos: `<ul aria-label="Lista de productos">` con un `<li key={producto.id}>` y `<TarjetaProducto productoId={producto.id} />` por cada producto.

## Componente `TarjetaProducto` (`web/src/catalogo/TarjetaProducto.tsx`)

### Props

| Prop | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `productoId` | `number` | Sí | ID del producto a consultar en el store de Redux mediante `useAppSelector`. |

### Comportamiento y accesibilidad

- Obtiene el producto desde `estado.catalogo.productos` usando `useAppSelector`.
- Renderiza un `<article aria-labelledby="producto-titulo-{id}">` con:
  - Encabezado `<h3>` con el `nombre` del producto.
  - Precio formateado en pesos argentinos usando `Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })`.
  - Estado de stock: muestra `Stock: {stock}` cuando `stock > 0`, o `Sin stock` cuando `stock === 0`.
