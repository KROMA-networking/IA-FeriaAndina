import { pool } from './db.ts';
import { calcularTotalesPedido } from './descuentos.ts';

export interface DatosCrearPedido {
  cooperativaId: number;
  productoId: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  productoId: number;
  cantidad: number;
  subtotal: number;
  descuento: number;
  total: number;
  creadoEn: string;
}

export type ResultadoCrearPedido =
  | { estado: 'creado'; pedido: Pedido }
  | { estado: 'no_encontrado' }
  | { estado: 'stock_insuficiente' };

interface ProductoBloqueado {
  id: number;
  precio: number;
  stock: number;
}

/**
 * Crea un pedido dentro de una transacción, verificando pertenencia a la cooperativa
 * y descontando el stock sin permitir valores negativos.
 */
export async function crearPedido(
  datos: DatosCrearPedido,
): Promise<ResultadoCrearPedido> {
  const { cooperativaId, productoId, cantidad } = datos;
  const cliente = await pool.connect();

  try {
    await cliente.query('BEGIN');

    const consultaProducto = `
      SELECT id, precio, stock
      FROM producto
      WHERE id = $1 AND cooperativa_id = $2
      FOR UPDATE
    `;
    const resultadoProducto = await cliente.query<ProductoBloqueado>(
      consultaProducto,
      [productoId, cooperativaId],
    );

    if (resultadoProducto.rows.length === 0) {
      await cliente.query('ROLLBACK');
      return { estado: 'no_encontrado' };
    }

    const producto = resultadoProducto.rows[0];
    if (producto.stock < cantidad) {
      await cliente.query('ROLLBACK');
      return { estado: 'stock_insuficiente' };
    }

    const consultaActualizarStock = `
      UPDATE producto
      SET stock = stock - $1
      WHERE id = $2 AND cooperativa_id = $3 AND stock >= $1
      RETURNING stock
    `;
    const resultadoStock = await cliente.query<{ stock: number }>(
      consultaActualizarStock,
      [cantidad, productoId, cooperativaId],
    );

    if (resultadoStock.rows.length === 0) {
      await cliente.query('ROLLBACK');
      return { estado: 'stock_insuficiente' };
    }

    const { subtotal, descuento, total } = calcularTotalesPedido(
      producto.precio,
      cantidad,
    );

    const consultaInsertarPedido = `
      INSERT INTO pedido (cooperativa_id, producto_id, cantidad, subtotal, descuento, total)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        cooperativa_id AS "cooperativaId",
        producto_id AS "productoId",
        cantidad,
        subtotal,
        descuento,
        total,
        creado_en AS "creadoEn"
    `;
    const resultadoPedido = await cliente.query<Pedido>(consultaInsertarPedido, [
      cooperativaId,
      productoId,
      cantidad,
      subtotal,
      descuento,
      total,
    ]);

    await cliente.query('COMMIT');
    return {
      estado: 'creado',
      pedido: resultadoPedido.rows[0],
    };
  } catch (err) {
    try {
      await cliente.query('ROLLBACK');
    } catch {
      // Se preserva el error original si falla el ROLLBACK.
    }
    throw err;
  } finally {
    cliente.release();
  }
}
