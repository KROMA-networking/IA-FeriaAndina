import express, { type NextFunction, type Request, type Response } from 'express';
import { productosRouter } from './rutas/productos.routes.ts';

/**
 * Crea y configura la aplicación Express con rutas y manejo genérico de errores.
 */
export function crearApp() {
  const app = express();

  app.use(productosRouter);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error inesperado en la API:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

export const app = crearApp();
