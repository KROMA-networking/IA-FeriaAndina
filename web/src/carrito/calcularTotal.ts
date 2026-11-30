/**
 * Representa un producto dentro del carrito de compras.
 */
export interface ItemCarrito {
  precio: number;
  cantidad: number;
  /** Descuento proporcional entre 0 y 1 (por ejemplo, 0.2 equivale a 20%). */
  descuento?: number;
}

/**
 * Calcula el importe total del carrito redondeado a 2 decimales.
 * Lanza un error si algún producto tiene cantidad, precio o descuento inválidos.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (!Number.isFinite(item.cantidad) || item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    if (!Number.isFinite(item.precio) || item.precio < 0) {
      throw new Error('Precio inválido');
    }

    const descuento = item.descuento ?? 0;
    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
      throw new Error('Descuento inválido');
    }

    total += item.precio * item.cantidad * (1 - descuento);
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
