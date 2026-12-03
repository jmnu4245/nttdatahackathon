import path from "node:path";
import { openDb } from "./index";
import { seedDatabase } from "./seed";

// Misma BD que usa el servidor de desarrollo (apps/api/data/bicicampus.db), sea cual sea el cwd.
const DB_PATH = path.resolve(__dirname, "..", "..", "data", "bicicampus.db");

const db = openDb(DB_PATH);
seedDatabase(db);
db.close();

console.log(`Seed cargado en ${DB_PATH}`);
