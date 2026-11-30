import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal', () => {
  it('devuelve 0 para un carrito vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('calcula el total de un producto con descuento redondeado a 2 decimales', () => {
    expect(calcularTotal([{ precio: 100, cantidad: 2, descuento: 0.15 }])).toBe(170);
    expect(calcularTotal([{ precio: 99.99, cantidad: 1, descuento: 0.15 }])).toBe(84.99);
  });

  it('lanza un error cuando alguna cantidad es negativa o no finita', () => {
    expect(() => calcularTotal([{ precio: 50, cantidad: -1 }])).toThrow('Cantidad inválida');
    expect(() => calcularTotal([{ precio: 50, cantidad: Number.NaN }])).toThrow('Cantidad inválida');
    expect(() => calcularTotal([{ precio: 50, cantidad: Number.POSITIVE_INFINITY }])).toThrow(
      'Cantidad inválida',
    );
  });

  it('lanza un error cuando algún precio es negativo o no finito', () => {
    expect(() => calcularTotal([{ precio: -10, cantidad: 1 }])).toThrow('Precio inválido');
    expect(() => calcularTotal([{ precio: Number.NaN, cantidad: 1 }])).toThrow('Precio inválido');
    expect(() => calcularTotal([{ precio: Number.POSITIVE_INFINITY, cantidad: 1 }])).toThrow(
      'Precio inválido',
    );
  });

  it('lanza un error cuando algún descuento está fuera de [0, 1] o no es finito', () => {
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: -0.1 }])).toThrow(
      'Descuento inválido',
    );
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.1 }])).toThrow(
      'Descuento inválido',
    );
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: Number.NaN }])).toThrow(
      'Descuento inválido',
    );
    expect(() =>
      calcularTotal([{ precio: 100, cantidad: 1, descuento: Number.POSITIVE_INFINITY }]),
    ).toThrow('Descuento inválido');
  });
});
