import { Router } from 'express';
import { listarProductos } from '../controladores/productos.controller.ts';
import { validarConsultaProductos } from '../validaciones/productos.validaciones.ts';

export const productosRouter = Router();

productosRouter.get('/productos', validarConsultaProductos, listarProductos);
