import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve cero para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("aplica el descuento y redondea el total a dos decimales", () => {
    expect(calcularTotal([{ precio: 19.99, cantidad: 2, descuento: 0.15 }])).toBe(33.98);
  });

  it("lanza un error si una cantidad es negativa", () => {
    expect(() => calcularTotal([{ precio: 10, cantidad: -1 }])).toThrow(
      new Error("Cantidad inválida"),
    );
  });

  it("lanza un error si el descuento está fuera del rango de cero a uno", () => {
    expect(() => calcularTotal([{ precio: 10, cantidad: 1, descuento: -0.1 }])).toThrow(
      new Error("Descuento inválido"),
    );
    expect(() => calcularTotal([{ precio: 10, cantidad: 1, descuento: 1.1 }])).toThrow(
      new Error("Descuento inválido"),
    );
  });

  it("lanza un error si el precio es negativo", () => {
    expect(() => calcularTotal([{ precio: -1, cantidad: 1 }])).toThrow(
      new Error("Precio inválido"),
    );
  });

  it("lanza un error si el precio no es finito", () => {
    expect(() => calcularTotal([{ precio: Number.NaN, cantidad: 1 }])).toThrow(
      new Error("Precio inválido"),
    );
    expect(() => calcularTotal([{ precio: Number.POSITIVE_INFINITY, cantidad: 1 }])).toThrow(
      new Error("Precio inválido"),
    );
  });

  it("lanza un error si la cantidad no es finita", () => {
    expect(() => calcularTotal([{ precio: 10, cantidad: Number.POSITIVE_INFINITY }])).toThrow(
      new Error("Cantidad inválida"),
    );
    expect(() => calcularTotal([{ precio: 10, cantidad: Number.NaN }])).toThrow(
      new Error("Cantidad inválida"),
    );
  });
});
