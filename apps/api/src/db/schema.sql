CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('USUARIO','OPERARIO','GESTOR')),
  bloqueado_hasta TEXT NULL
);

CREATE TABLE IF NOT EXISTS estaciones (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  capacidad INTEGER NOT NULL CHECK (capacidad > 0),
  activa INTEGER NOT NULL CHECK (activa IN (0,1))
);

CREATE TABLE IF NOT EXISTS vehiculos (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('BICI','PATINETE')),
  estacion_id TEXT NULL REFERENCES estaciones(id),
  estado TEXT NOT NULL CHECK (estado IN ('DISPONIBLE','RESERVADO','EN_USO','AVERIADO')),
  bateria INTEGER NULL CHECK (bateria IS NULL OR (bateria BETWEEN 0 AND 100))
);

CREATE TABLE IF NOT EXISTS reservas (
  id TEXT PRIMARY KEY,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  creada_en TEXT NOT NULL,
  expira_en TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('ACTIVA','CONSUMIDA','CADUCADA'))
);

CREATE TABLE IF NOT EXISTS prestamos (
  id TEXT PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  estacion_origen_id TEXT NOT NULL REFERENCES estaciones(id),
  estacion_destino_id TEXT NULL REFERENCES estaciones(id),
  inicio TEXT NOT NULL,
  fin TEXT NULL,
  minutos INTEGER NULL,
  estado TEXT NOT NULL CHECK (estado IN ('EN_CURSO','FINALIZADO')),
  excedido INTEGER NOT NULL DEFAULT 0 CHECK (excedido IN (0,1)),
  importe_cent INTEGER NULL,
  recargo_cent INTEGER NULL,
  bono_aplicado TEXT NULL CHECK (bono_aplicado IS NULL OR bono_aplicado IN ('BASICO','PLUS')),
  sin_cobro INTEGER NOT NULL DEFAULT 0 CHECK (sin_cobro IN (0,1))
);

CREATE TABLE IF NOT EXISTS bonos (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('BASICO','PLUS')),
  desde TEXT NOT NULL,
  hasta TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bonos_usuario ON bonos(usuario_id);

CREATE TABLE IF NOT EXISTS incidencias (
  id TEXT PRIMARY KEY,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('FRENOS','PINCHAZO','BATERIA','LUCES','CADENA','OTRO')),
  gravedad TEXT NOT NULL CHECK (gravedad IN ('GRAVE','LEVE')),
  descripcion TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('ABIERTA','EN_REPARACION','RESUELTA')),
  creada_en TEXT NOT NULL,
  resuelta_en TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_incidencias_vehiculo ON incidencias(vehiculo_id);
