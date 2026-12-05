import { Catalogo } from './catalogo/Catalogo';
import estilos from './App.module.css';

export function App() {
  return (
    <main className={estilos.principal}>
      <header className={estilos.encabezado}>
        <h1 className={estilos.titulo}>Feria Andina</h1>
      </header>
      <Catalogo cooperativaId={1} />
    </main>
  );
}
