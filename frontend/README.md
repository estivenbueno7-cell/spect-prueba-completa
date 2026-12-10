# TaskNotify · Frontend

Interfaz en React + Vite para el backend Spring Boot de TaskNotify. La persona escribe su correo,
y ve, crea, marca como hechas y elimina sus tareas. No hay login: el correo es la llave de la lista.
El aviso por correo lo envía el backend a través del Worker de Cloudflare.

## Requisitos

- Node.js 20 o superior
- El backend corriendo (por defecto en `http://localhost:8080`)

## Desarrollo local

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

En desarrollo, Vite redirige `/api` al backend (`http://localhost:8080`), así que no necesitas
configurar CORS ni variables. Si tu backend usa otro puerto: `DEV_API_TARGET=http://localhost:9000 npm run dev`.

## Pruebas y build

```bash
npm test           # Vitest + React Testing Library (backend simulado, sin red)
npm run build      # genera dist/
```

## Variables de entorno

| Variable | Uso |
|---|---|
| `VITE_API_BASE_URL` | URL pública del backend (por ejemplo, la de Railway). Déjala vacía en desarrollo. |

Es una variable **pública**: queda dentro del bundle. Nunca pongas secretos en variables `VITE_*`.
El secreto del Worker (`WORKER_SECRET`) vive solo en el backend y en el Worker.

## Despliegue en Vercel (CLI)

```bash
cd frontend
vercel env add VITE_API_BASE_URL production   # pega la URL pública del backend
vercel --prod
```

El backend ya permite cualquier origen (`@CrossOrigin(origins = "*")`), así que no hace falta más
configuración para que Vercel pueda llamarlo.

## Estructura

```
src/
├── App.jsx                  estado y acciones (cargar, añadir, completar, eliminar)
├── api/tasks.js             cliente del TaskController
├── lib/email.js             validación y normalización del correo
├── components/
│   ├── EmailEntryForm.jsx   pantalla de entrada
│   ├── TaskForm.jsx         formulario de nueva tarea
│   ├── TaskList.jsx         lista, filtros y estados (cargando, error, vacío)
│   ├── TaskItem.jsx         fila de tarea con sello y confirmación de borrado
│   └── Notice.jsx           avisos de éxito y de error
├── styles.css               sistema visual
└── test/                    pruebas
```
