import path from "node:path";
import { createApp } from "./app";
import { openDb } from "./db/index";
import { isDatabaseEmpty, seedDatabase } from "./db/seed";

const PORT = 3001;
const DB_PATH = path.resolve(__dirname, "..", "data", "bicicampus.db");

const db = openDb(DB_PATH);
if (isDatabaseEmpty(db)) seedDatabase(db);

const app = createApp({ db });

app.listen(PORT, () => {
  console.log(`API BiciCampus escuchando en http://localhost:${PORT}/api`);
});
