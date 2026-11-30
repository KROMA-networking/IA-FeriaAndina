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
 * Lanza un error si algún producto tiene una cantidad negativa.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    const descuento = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - descuento);
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
