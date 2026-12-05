import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { DespachoApp, EstadoRaiz } from './store';

export const useAppDispatch = (): DespachoApp => useDispatch<DespachoApp>();
export const useAppSelector: TypedUseSelectorHook<EstadoRaiz> = useSelector;
