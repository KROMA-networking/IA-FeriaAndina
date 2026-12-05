import { useAppSelector } from '../almacen/hooks';
import estilos from './TarjetaProducto.module.css';

export interface TarjetaProductoProps {
  productoId: number;
}

const formateadorPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

/**
 * Muestra la información de un producto del catálogo obtenido desde Redux.
 */
export function TarjetaProducto({ productoId }: TarjetaProductoProps) {
  const producto = useAppSelector((estado) =>
    estado.catalogo.productos.find((item) => item.id === productoId),
  );

  if (!producto) {
    return null;
  }

  const sinStock = producto.stock === 0;
  const tituloId = `producto-titulo-${producto.id}`;

  return (
    <article className={estilos.tarjeta} aria-labelledby={tituloId}>
      <h3 id={tituloId} className={estilos.nombre}>
        {producto.nombre}
      </h3>
      <p className={estilos.precio}>{formateadorPrecio.format(producto.precio)}</p>
      <p className={sinStock ? estilos.sinStock : estilos.stock}>
        {sinStock ? 'Sin stock' : `Stock: ${producto.stock}`}
      </p>
    </article>
  );
}
