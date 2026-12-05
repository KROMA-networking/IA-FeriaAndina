import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { crearAlmacen } from '../almacen/store';
import type { Producto } from './catalogoSlice';
import { TarjetaProducto } from './TarjetaProducto';

function renderizarTarjeta(productos: Producto[], productoId: number) {
  const almacen = crearAlmacen({
    catalogo: {
      productos,
      estado: 'exito',
      error: null,
    },
  });

  return render(
    <Provider store={almacen}>
      <TarjetaProducto productoId={productoId} />
    </Provider>,
  );
}

describe('TarjetaProducto', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra nombre, precio en pesos argentinos y stock disponible', () => {
    const productos: Producto[] = [
      { id: 1, nombre: 'Quinoa blanca orgánica 500g', precio: 3200, stock: 25 },
    ];

    renderizarTarjeta(productos, 1);

    const tarjeta = screen.getByRole('article', {
      name: 'Quinoa blanca orgánica 500g',
    });
    expect(tarjeta).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Quinoa blanca orgánica 500g' }),
    ).toBeInTheDocument();

    expect(screen.getByText(/\$\s*3\.200,00/)).toBeInTheDocument();
    expect(screen.getByText('Stock: 25')).toBeInTheDocument();
    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument();
  });

  it('muestra "Sin stock" cuando el stock es 0', () => {
    const productos: Producto[] = [
      { id: 5, nombre: 'Miel de cardón 250g', precio: 4200, stock: 0 },
    ];

    renderizarTarjeta(productos, 5);

    expect(
      screen.getByRole('heading', { level: 3, name: 'Miel de cardón 250g' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.queryByText(/Stock:/)).not.toBeInTheDocument();
  });
});
