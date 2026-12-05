import pg from 'pg';

const { Pool } = pg;

/**
 * Pool de conexiones a PostgreSQL configurado mediante variables de entorno estándar de pg.
 */
export const pool = new Pool();
