import { app } from './app.ts';

const puertoEnv = Number(process.env.PORT);
const puerto = Number.isInteger(puertoEnv) && puertoEnv > 0 ? puertoEnv : 3000;

app.listen(puerto, () => {
  console.log(`Servidor escuchando en http://localhost:${puerto}`);
});
