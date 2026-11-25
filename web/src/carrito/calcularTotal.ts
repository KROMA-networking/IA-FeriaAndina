export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

export function calcularTotal(items: ItemCarrito[]): number {
  const total = items.reduce((acumulado, item) => {
    if (!Number.isFinite(item.cantidad) || item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    if (!Number.isFinite(item.precio) || item.precio < 0) {
      throw new Error("Precio inválido");
    }

    const descuento = item.descuento ?? 0;
    if (!(descuento >= 0 && descuento <= 1)) {
      throw new Error("Descuento inválido");
    }

    return acumulado + item.precio * item.cantidad * (1 - descuento);
  }, 0);

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
