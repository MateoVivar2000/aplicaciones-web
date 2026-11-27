# Aplicaciones Web — Proyecto integrador

Universidad Politécnica Salesiana · Mateo Vivar · Docente: Ing. Jose Jaime

Un solo proyecto (gestor de tareas) que crece en cada unidad. Cada entrega queda marcada con una etiqueta de Git:

| Unidad | Entrega | Carpeta | Etiqueta |
|---|---|---|---|
| 2 | API REST (Express + MongoDB) | `backend/` | `unidad-2` |
| 3 | SPA/PWA con Vue 3 que consume la API | `frontend/` | `unidad-3` |
| 4 | Despliegue integral en producción (CI/CD, seguridad, métricas) | todo el repo | `unidad-4` |

Para ver el proyecto tal como se entregó en una unidad: `git checkout unidad-3`.

## Producción (Unidad 4)

| Capa | Carpeta | Plataforma | URL |
|---|---|---|---|
| Front-end (Vue 3 SPA/PWA) | `frontend/` | Vercel | https://&lt;completar&gt;.vercel.app |
| API REST (Express + Socket.io) | `backend/` | Render | https://unidad-2-1-m3ru.onrender.com |
| Base de datos | — | MongoDB Atlas (M0) | — |

Health check: `GET /health` en la API.

## Estructura

```
aplweb-u4/
├─ frontend/          Vue 3 + Vite + PWA (vercel.json)
├─ backend/           Express 5 + Mongoose (app.js, server.js, test/)
├─ render.yaml        Configuración del servicio en Render (rootDir: backend)
└─ .github/workflows/ci.yml   Pruebas, build y deploy
```

## Variables de entorno

Nunca se sube un `.env`; cada carpeta tiene su `.env.example`.

**frontend** (Vercel → Settings → Environment Variables)

| Variable | Valor |
|---|---|
| `VITE_API_URL` | URL de la API, sin `/` al final |

**backend** (Render → Environment)

| Variable | Uso |
|---|---|
| `PORT` | Lo asigna Render |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Usuario de Atlas con `readWrite` solo en `gestion_tareas` |
| `CORS_ORIGINS` | Dominio de Vercel (+ `http://localhost:5173`), separados por comas |
| `RATE_LIMIT_PER_MIN` | Peticiones por minuto por IP (300) |

## Desarrollo local

```bash
# API
cd backend && npm install && cp .env.example .env && npm run dev   # :3000
# Front
cd frontend && npm install && cp .env.example .env && npm run dev  # :5173
```

## Pruebas

```bash
cd backend && npm test                      # node:test + supertest
cd frontend && npm run test:unit -- --run   # Vitest
```

## Flujo de despliegue

1. `push` a `main` → GitHub Actions: pruebas de la API (con MongoDB de servicio) y lint + pruebas + build del front.
2. Si todo pasa → se llama al *Deploy Hook* de Render y se espera a que `/health` responda 200.
3. Vercel despliega `frontend/` en cada push a `main` (producción) y en cada PR (preview).

## Reversión

- **Front**: Vercel → Deployments → versión anterior → *Instant Rollback*.
- **API**: Render → Events → deploy anterior → *Rollback*.
- **Código**: `git revert <commit> && git push`.
- **Datos**: `cd backend && npm run backup` (mongodump); restaurar con `mongorestore --drop --gzip --archive=<archivo>`.

## Rendimiento

```bash
cd backend && npm run bench -- https://unidad-2-1-m3ru.onrender.com/api/tareas
```
Front: Chrome DevTools → Lighthouse (móvil).
