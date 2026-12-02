import path from "node:path";
import { createApp } from "./app";
import { openDb } from "./db/index";

const PORT = 3001;
const DB_PATH = path.resolve(__dirname, "..", "data", "bicicampus.db");

const app = createApp({ db: openDb(DB_PATH) });

app.listen(PORT, () => {
  console.log(`API BiciCampus escuchando en http://localhost:${PORT}/api`);
});
