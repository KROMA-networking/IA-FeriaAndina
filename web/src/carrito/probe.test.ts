import { it } from "vitest";
import { calcularTotal } from "./calcularTotal";

it("probe", () => {
  const casos: Record<string, Parameters<typeof calcularTotal>[0]> = {
    "descuento 1.5": [{ precio: 100, cantidad: 1, descuento: 1.5 }],
    "descuento NaN": [{ precio: 100, cantidad: 1, descuento: NaN }],
    "precio NaN": [{ precio: NaN, cantidad: 1 }],
    "precio Infinity": [{ precio: Infinity, cantidad: 1 }],
    "cantidad Infinity": [{ precio: 10, cantidad: Infinity }],
  };
  for (const [nombre, items] of Object.entries(casos)) {
    try {
      console.log(nombre, "=>", calcularTotal(items));
    } catch (e) {
      console.log(nombre, "=> error:", (e as Error).message);
    }
  }
});