import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearAlmacen } from '../almacen/store';
import { Catalogo } from './Catalogo';
import type { Producto } from './catalogoSlice';

function renderizarCatalogo(cooperativaId: number) {
  const almacen = crearAlmacen();
  return {
    almacen,
    ...render(
      <Provider store={almacen}>
        <Catalogo cooperativaId={cooperativaId} />
      </Provider>,
    ),
  };
}

describe('Catalogo', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('muestra "Cargando..." y luego la lista de productos de la cooperativa', async () => {
    const productosMock: Producto[] = [
      { id: 1, nombre: 'Quinoa blanca orgánica 500g', precio: 3200, stock: 25 },
      { id: 2, nombre: 'Miel de cardón 250g', precio: 4200, stock: 0 },
    ];

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => productosMock,
    } as Response);

    renderizarCatalogo(1);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando...');

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Quinoa blanca orgánica 500g' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Miel de cardón 250g' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith('/productos?cooperativaId=1');
  });

  it('muestra mensaje cuando la cooperativa no tiene productos', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    renderizarCatalogo(2);

    expect(
      await screen.findByText('No hay productos disponibles para esta cooperativa.'),
    ).toBeInTheDocument();
  });

  it('muestra un mensaje de error cuando la API responde con fallo', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'cooperativaId es obligatorio y debe ser un entero positivo' }),
    } as Response);

    renderizarCatalogo(0);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'cooperativaId es obligatorio y debe ser un entero positivo',
    );
  });

  it('vuelve a pedir productos cuando cambia cooperativaId', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 1, nombre: 'Producto Coop 1', precio: 1000, stock: 3 }],
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 2, nombre: 'Producto Coop 2', precio: 2000, stock: 5 }],
      } as Response);

    const almacen = crearAlmacen();
    const { rerender } = render(
      <Provider store={almacen}>
        <Catalogo cooperativaId={1} />
      </Provider>,
    );

    expect(await screen.findByText('Producto Coop 1')).toBeInTheDocument();

    rerender(
      <Provider store={almacen}>
        <Catalogo cooperativaId={2} />
      </Provider>,
    );

    expect(await screen.findByText('Producto Coop 2')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenNthCalledWith(1, '/productos?cooperativaId=1');
    expect(fetchSpy).toHaveBeenNthCalledWith(2, '/productos?cooperativaId=2');
  });
});
