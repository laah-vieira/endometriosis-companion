import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";
import { seedDatabase } from "./seed";

// DB de exemplo: PGlite (Postgres em WASM, em memória) acessado via Drizzle ORM.
// Simula consultas e persistências reais. Vive no processo do servidor e é
// populado com dados de demonstração no primeiro acesso.

type DrizzleDB = ReturnType<typeof drizzle<typeof schema>>;

let dbPromise: Promise<DrizzleDB> | undefined;

// As migrações do PGlite embutido são feitas via SQL bruto (sem drizzle-kit),
// mantendo o setup em memória autocontido.
const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS symptoms (
    id text PRIMARY KEY,
    date text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    pain integer NOT NULL,
    pain_location text,
    bloating boolean NOT NULL DEFAULT false,
    bleeding text NOT NULL DEFAULT 'none',
    nausea boolean NOT NULL DEFAULT false,
    pain_sex boolean NOT NULL DEFAULT false,
    pain_poop boolean NOT NULL DEFAULT false,
    pain_pee boolean NOT NULL DEFAULT false,
    mood integer NOT NULL,
    energy integer NOT NULL,
    notes text
  );
  CREATE TABLE IF NOT EXISTS periods (
    id text PRIMARY KEY,
    start text NOT NULL,
    "end" text
  );
  CREATE TABLE IF NOT EXISTS medications (
    id text PRIMARY KEY,
    name text NOT NULL,
    dose text NOT NULL DEFAULT '',
    frequency text NOT NULL DEFAULT '',
    times text[] NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS med_logs (
    id text PRIMARY KEY,
    med_id text NOT NULL,
    date text NOT NULL,
    time text NOT NULL
  );
  CREATE TABLE IF NOT EXISTS appointments (
    id text PRIMARY KEY,
    title text NOT NULL,
    doctor text,
    date text NOT NULL,
    time text,
    notes text
  );
  CREATE TABLE IF NOT EXISTS sleep (
    id text PRIMARY KEY,
    date text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    hours real NOT NULL,
    quality integer NOT NULL,
    notes text
  );
  CREATE TABLE IF NOT EXISTS food (
    id text PRIMARY KEY,
    date text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    meal text NOT NULL,
    description text NOT NULL,
    triggers text[] NOT NULL DEFAULT '{}',
    notes text
  );
  CREATE TABLE IF NOT EXISTS exercise (
    id text PRIMARY KEY,
    date text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    type text NOT NULL,
    minutes integer NOT NULL,
    intensity text NOT NULL,
    notes text
  );
  CREATE TABLE IF NOT EXISTS surgeries (
    id text PRIMARY KEY,
    date text NOT NULL,
    name text NOT NULL,
    hospital text,
    surgeon text,
    notes text
  );
  CREATE TABLE IF NOT EXISTS exams (
    id text PRIMARY KEY,
    date text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    name text NOT NULL,
    file_name text NOT NULL,
    file_type text NOT NULL,
    data_url text NOT NULL,
    notes text
  );
`;

async function init(): Promise<DrizzleDB> {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await client.exec(CREATE_TABLES_SQL);
  await seedDatabase(db);
  return db;
}

export function getDb(): Promise<DrizzleDB> {
  if (!dbPromise) {
    dbPromise = init();
  }
  return dbPromise;
}
