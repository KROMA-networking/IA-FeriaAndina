import type { NextFunction, Request, Response } from 'express';
import { listarProductosPorCooperativa } from '../servicios/productos.service.ts';
import type { ConsultaProductosLocals } from '../validaciones/productos.validaciones.ts';

/**
 * Controlador de GET /productos: lee los parámetros validados de res.locals
 * y delega la consulta paginada al servicio de productos.
 */
export async function listarProductos(
  _req: Request,
  res: Response<unknown, ConsultaProductosLocals>,
  next: NextFunction,
): Promise<void> {
  try {
    const { cooperativaId, pagina } = res.locals;

    const productos = await listarProductosPorCooperativa(cooperativaId, pagina);
    res.json(productos);
  } catch (err) {
    next(err);
  }
}
