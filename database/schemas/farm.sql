CREATE TABLE IF NOT EXISTS farms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    crop TEXT,
    area_hectares DOUBLE PRECISION,
    lat DOUBLE PRECISION,
    lon DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS zones (
    id TEXT PRIMARY KEY,
    farm_id TEXT REFERENCES farms(id),
    name TEXT,
    geom geometry(Polygon, 4326),
    area_hectares DOUBLE PRECISION
);
