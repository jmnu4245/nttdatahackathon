import { createApp } from "./app";

const PORT = 3001;

const app = createApp();

app.listen(PORT, () => {
  console.log(`API BiciCampus escuchando en http://localhost:${PORT}/api`);
});
