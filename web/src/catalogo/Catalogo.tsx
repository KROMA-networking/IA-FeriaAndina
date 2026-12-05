import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../almacen/hooks';
import { cargarProductos } from './catalogoSlice';
import { TarjetaProducto } from './TarjetaProducto';
import estilos from './Catalogo.module.css';

export interface CatalogoProps {
  cooperativaId: number;
  pagina?: number;
}

/**
 * Lista los productos de una cooperativa gestionando carga, error y estado vacío en Redux.
 */
export function Catalogo({ cooperativaId, pagina }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((raiz) => raiz.catalogo);

  useEffect(() => {
    void dispatch(cargarProductos({ cooperativaId, pagina }));
  }, [dispatch, cooperativaId, pagina]);

  return (
    <section className={estilos.catalogo} aria-labelledby="titulo-catalogo">
      <h2 id="titulo-catalogo" className={estilos.titulo}>
        Catálogo de productos
      </h2>

      {(estado === 'inactivo' || estado === 'cargando') && (
        <p role="status" aria-live="polite" className={estilos.mensaje}>
          Cargando...
        </p>
      )}

      {estado === 'error' && (
        <p role="alert" className={estilos.error}>
          {error ?? 'No se pudieron cargar los productos'}
        </p>
      )}

      {estado === 'exito' && productos.length === 0 && (
        <p role="status" className={estilos.mensaje}>
          No hay productos disponibles para esta cooperativa.
        </p>
      )}

      {estado === 'exito' && productos.length > 0 && (
        <ul className={estilos.lista} aria-label="Lista de productos">
          {productos.map((producto) => (
            <li key={producto.id} className={estilos.item}>
              <TarjetaProducto productoId={producto.id} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
