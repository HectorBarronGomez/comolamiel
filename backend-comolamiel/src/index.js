// Punto de entrada del backend: conecta a MongoDB y levanta el servidor HTTP.
// Local: `npm run dev` (nodemon) · Producción en Render: `npm start`.

import app from './app.js';
import { connectDB } from './db.js';
import { PORT } from './config.js';

connectDB();

app.listen(PORT, () => {
  console.log(`>>> Servidor Backend corriendo en http://localhost:${PORT}`);
});