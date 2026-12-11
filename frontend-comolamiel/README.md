# Frontend – Cafetería "Como la miel"

Interfaz web del Sistema de Gestión de Inventarios.

**Tecnologías:** React 19, Vite, React Router, Axios, Tailwind CSS, lucide-react.

## Ejecución local

```bash
npm install
cp .env.example .env     # VITE_BASE_URL=http://localhost:4000/api
npm run dev              # http://localhost:5173
```

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila la aplicación en `dist/` |
| `npm run preview` | Sirve la compilación localmente |
| `npm run lint` | Revisión de código con oxlint |

## Despliegue en Render (Static Site)

- Root Directory: `frontend-comolamiel`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Variable de entorno: `VITE_BASE_URL=https://comolamiel-backend.onrender.com/api`
- Rewrite: `/*` → `/index.html`

Guía completa: ver el Manual de despliegue y el Manual de usuario del proyecto.
