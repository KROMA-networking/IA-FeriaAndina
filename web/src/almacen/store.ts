import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { catalogoReducer, type EstadoCatalogo } from '../catalogo/catalogoSlice';

const reducerRaiz = combineReducers({
  catalogo: catalogoReducer,
});

export interface EstadoPreloadAlmacen {
  catalogo?: EstadoCatalogo;
}

/**
 * Crea una instancia del store de Redux (útil tanto en producción como en tests).
 */
export function crearAlmacen(estadoInicial?: EstadoPreloadAlmacen) {
  return configureStore({
    reducer: reducerRaiz,
    preloadedState: estadoInicial,
  });
}

export const store = crearAlmacen();

export type EstadoRaiz = ReturnType<typeof store.getState>;
export type DespachoApp = typeof store.dispatch;
