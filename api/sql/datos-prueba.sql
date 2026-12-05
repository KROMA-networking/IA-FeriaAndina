-- Datos de prueba para Feria Andina
-- 2 cooperativas, 26 productos para la cooperativa 1 (para probar paginación de a 20)
-- y 4 productos para la cooperativa 2, incluyendo productos con stock 0.

BEGIN;

INSERT INTO cooperativa (id, nombre) VALUES
  (1, 'Cooperativa Valle Calchaquí'),
  (2, 'Cooperativa Puna Viva');

INSERT INTO producto (cooperativa_id, nombre, precio, stock) VALUES
  (1, 'Quinoa blanca orgánica 500g', 3200, 25),
  (1, 'Quinoa roja andina 500g', 3500, 18),
  (1, 'Amaranto tostado 250g', 2400, 30),
  (1, 'Miel multifloral de altura 500g', 5800, 14),
  (1, 'Miel de cardón 250g', 4200, 0),
  (1, 'Harina de algarroba 500g', 2900, 22),
  (1, 'Charqui de llama 200g', 7500, 9),
  (1, 'Queso de cabra estacionado 400g', 6400, 11),
  (1, 'Dulce de cayote artesanal 450g', 4600, 16),
  (1, 'Dulce de membrillo casero 500g', 3900, 20),
  (1, 'Pimentón dulce de Cachi 250g', 3100, 35),
  (1, 'Ají molido de la quebrada 200g', 2700, 28),
  (1, 'Orégano serrano 100g', 1900, 40),
  (1, 'Tomillo de cerro 100g', 2100, 15),
  (1, 'Té de muña muña 50g', 2600, 19),
  (1, 'Yerba mate con poleo 500g', 3800, 24),
  (1, 'Aceite de oliva extra virgen 500ml', 8900, 12),
  (1, 'Aceitunas verdes en salmuera 400g', 3400, 17),
  (1, 'Nueces criollas peladas 250g', 5200, 13),
  (1, 'Pasas de uva sin semilla 500g', 3600, 21),
  (1, 'Maíz morado entero 1kg', 4100, 10),
  (1, 'Maíz capia para mazamorra 1kg', 3700, 14),
  (1, 'Papa andina deshidratada (chuño) 500g', 4400, 8),
  (1, 'Arrope de chañar 350g', 4900, 0),
  (1, 'Mermelada de tuna 400g', 4300, 12),
  (1, 'Alfeñiques de caña (pack x10)', 2800, 27),
  (2, 'Manta tejida en telar criollo', 45000, 4),
  (2, 'Bufanda de lana de oveja', 18500, 7),
  (2, 'Camino de mesa en llama', 32000, 0),
  (2, 'Poncho artesanal de aguayo', 78000, 2);

SELECT setval(
  pg_get_serial_sequence('cooperativa', 'id'),
  (SELECT COALESCE(MAX(id), 1) FROM cooperativa)
);

SELECT setval(
  pg_get_serial_sequence('producto', 'id'),
  (SELECT COALESCE(MAX(id), 1) FROM producto)
);

COMMIT;
