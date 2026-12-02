import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import Database from "better-sqlite3";

const SCHEMA_PATH = join(__dirname, "schema.sql");

export function openDb(path: string = "apps/api/data/bicicampus.db"): Database.Database {
  if (path !== ":memory:") {
    mkdirSync(dirname(path), { recursive: true });
  }
  const db = new Database(path);
  db.exec(readFileSync(SCHEMA_PATH, "utf8"));
  return db;
}
