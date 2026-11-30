# Comparativa M1 · calcularTotal

## Herramientas usadas
- **Herramienta A:** GitHub Copilot (modo Agent en VS Code), modelo GPT-6 Luna (elegido en modo Auto). Rama `lab/clase1-copilot`. *(Nota: la corrida se ejecutó cuando solo existía `AGENTS.md`, antes de agregar `.github/copilot-instructions.md`.)*
- **Herramienta B:** Antigravity IDE (modo Agent), modelo `Gemini 4 Hydrogen High` (tras un fallo inicial de sesión en 1 s con `Gemini 3.8 Flash High` mientras el IDE se actualizaba). Rama `lab/clase1-antigravity`.

## Comparación
| Criterio | GitHub Copilot | Antigravity |
|---|---|---|
| Tiempo hasta una versión aceptable | ~35 min en total (el agente tardó menos de 2 min; el resto fue revisión y pruebas manuales) | ~36 min en total (17:56 a 18:32; el código inicial tardó 1 min y el resto fue destrabar un bloqueo de Windows sobre Vitest 5/Rolldown, probar casos borde y validar) |
| Correcciones necesarias | 3 pedidos tras el prompt original (configurar Vitest, agregar validaciones y rechazar precio no finito), 0 ediciones manuales al código | 4 interacciones tras el prompt original (autorizar `vitest` + `typescript`, probar el binding WASI, bajar a `vitest@^3.2.4` y agregar validaciones de casos borde), 0 ediciones manuales al código |
| Tests (¿pasan? ¿cubren casos borde?) | 7 de 7 pasan (`vitest ^5.1.2`). Cubren los 3 casos pedidos más precio negativo/no finito, cantidad no finita y descuento fuera de `[0, 1]`. No cubren cantidad decimal ni descuento no finito | 5 de 5 pasan (`vitest v3.2.7`, 6 ms) + `tsc --noEmit` sin errores. Cubren los 3 casos pedidos más `NaN`/`Infinity` y rangos en cantidad, precio y descuento. No cubren cantidad decimal |
| Fidelidad a `AGENTS.md` | Alta en el código: sin `any`, nombres en español, sin tocar `.env` y una sola dependencia (`vitest`). No configuró TypeScript (`tsconfig.json`) ni lint, y tropezó con la carpeta donde ejecutar `npm test` | Muy alta: sin `any`, nombres en español (`ItemCarrito`, `calcularTotal`), sin tocar `.env`, frenó **3 veces** para pedir permiso antes de instalar o cambiar dependencias, configuró `tsconfig.json` con `strict: true` y usó `npm --prefix web` sin problemas. No configuró lint |

## Evidencia

### 1. Probe manual de casos borde sobre la versión inicial (Antigravity)
Con los 3 tests del prompt pasando, la función todavía dejaba pasar entradas inválidas:

```text
precio NaN -> NaN
precio Infinity -> Infinity
precio negativo -> -10
descuento < 0 -> 120
descuento > 1 -> -50
```

### 2. Tests y typecheck finales · Antigravity (`lab/clase1-antigravity`)
```text
> feria-andina-web@1.0.0 test
> vitest run

 RUN  v3.2.7 C:/Users/sergi/Documents/Alkemy/IA-FeriaAndina/web

 ✓ src/carrito/calcularTotal.test.ts (5 tests) 6ms
   ✓ calcularTotal > devuelve 0 para un carrito vacío 2ms
   ✓ calcularTotal > calcula el total de un producto con descuento redondeado a 2 decimales 0ms
   ✓ calcularTotal > lanza un error cuando alguna cantidad es negativa o no finita 1ms
   ✓ calcularTotal > lanza un error cuando algún precio es negativo o no finito 0ms
   ✓ calcularTotal > lanza un error cuando algún descuento está fuera de [0, 1] o no es finito 1ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Duration  634ms
```

```text
> feria-andina-web@1.0.0 typecheck
> tsc --noEmit
(exit code 0)
```

### 3. Suite final de tests · GitHub Copilot (`lab/clase1-copilot`)
Los 7 tests pasaron en verde con `vitest ^5.1.2`. Salida real de `npm --prefix web test` en esa rama:

```text
 RUN  v5.1.2 C:/Users/sergi/Documents/Alkemy/IA-FeriaAndina/web

 ✓ src/carrito/calcularTotal.test.ts (7 tests) 7ms
   ✓ calcularTotal (7)
     ✓ devuelve cero para un carrito vacío 2ms
     ✓ aplica el descuento y redondea el total a dos decimales 0ms
     ✓ lanza un error si una cantidad es negativa 1ms
     ✓ lanza un error si el descuento está fuera del rango de cero a uno 0ms
     ✓ lanza un error si el precio es negativo 0ms
     ✓ lanza un error si el precio no es finito 0ms
     ✓ lanza un error si la cantidad no es finita 0ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Duration  260ms
```
## Comandos
- Instalar dependencias: npm --prefix web install
- Correr tests: npm --prefix web test
- Revisar estilo: npm --prefix web run lint (pendiente de configurar)
  
## Qué acepté, qué corregí y por qué
- **Qué acepté:** En ambas herramientas acepté la estructura de `web/src/carrito/calcularTotal.ts`, el tipado sin `any`, la nomenclatura del dominio en español y el redondeo a 2 decimales. En Antigravity acepté además el tipado `readonly ItemCarrito[]`, el uso de `Number.EPSILON` para redondeo, la verificación inicial en Node.js v24 sin instalar paquetes sin permiso y la configuración de `tsconfig.json` en modo estricto (`strict: true`).
- **Qué corregí y por qué:**
  1. **Validaciones faltantes:** Ambas implementaciones iniciales cumplieron literalmente el prompt (`cantidad < 0`), pero permitían precios negativos, `NaN`, `Infinity` y descuentos fuera de `[0, 1]`. En las dos ramas pedí validar con `Number.isFinite` y límites explícitos, junto con sus tests, para evitar totales corruptos en el carrito.
  2. **Configuración de Vitest en Windows:** En Copilot pedí configurar Vitest explícitamente. En Antigravity, `vitest ^5.1.2` fue bloqueado por la política de Application Control de Windows sobre el binario nativo de Rolldown (`ERR_DLOPEN_FAILED`), y el fallback `@rolldown/binding-wasm32-wasi` no resolvió rutas con letra de unidad (`C:\...`). Para no relajar la seguridad del sistema ni dejar dependencias rotas, aprobé quitar el paquete WASI y bajar a `vitest@^3.2.4`.
- **Mejora detectada en `AGENTS.md`:** En las instrucciones puse `npm test` sin aclarar que el comando corre dentro de `web/`. Copilot tropezó con esa ambigüedad; Antigravity la resolvió solo usando `npm --prefix web`. Conviene especificar el directorio de cada comando para futuras tareas.

## Un caso borde que el prompt no contemplaba
El prompt exigía lanzar `"Cantidad inválida"` solo cuando alguna cantidad fuera negativa, pero no contemplaba **valores no finitos (`NaN`, `Infinity`) ni rangos inválidos en `precio` y `descuento`**.

En ambas herramientas, la primera versión pasó todos los tests generados a partir del prompt, pero al ejecutar un probe manual con entradas patológicas aparecieron fallas silenciosas:
- `{ precio: NaN, cantidad: 1 }` devolvía `NaN` sin lanzar error.
- `{ precio: Infinity, cantidad: 1 }` devolvía `Infinity`.
- `{ precio: -10, cantidad: 1 }` devolvía `-10`.
- `{ precio: 100, cantidad: 1, descuento: -0.2 }` cobraba un recargo (`120`), y `descuento: 1.5` terminaba en un importe negativo (`-50`).

Esto mostró que los tests derivados solo del enunciado no alcanzan para garantizar robustez: fue necesario probar casos límite a mano y pedir validaciones explícitas (`Number.isFinite`, `precio >= 0` y `0 <= descuento <= 1`).

## Para qué tarea usaría cada herramienta
- **GitHub Copilot (VS Code):** Lo usaría para desarrollo cotidiano sobre un entorno ya armado, iteraciones rápidas y tests puntuales. Requirió menos aprobaciones intermedias de terminal y generó 7 tests bien separados por escenario.
- **Antigravity:** Lo usaría para configuración inicial del proyecto, diagnóstico de errores de entorno y tareas donde respetar estrictamente las reglas del repositorio es crítico. Cumplió al pie de la letra `AGENTS.md` (consultó 3 veces antes de instalar o modificar dependencias), dejó TypeScript estricto verificable con `typecheck` y explicó con precisión la causa raíz del bloqueo de Rolldown en Windows.
