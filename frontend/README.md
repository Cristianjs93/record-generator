# Frontend — Record Generator

Frontend React (TypeScript) para subir documentos, mostrar progreso de procesamiento y administrar usuarios generados.

## Stack

- React + Vite
- TypeScript (strict)
- Axios (cliente HTTP)
- Vitest + Testing Library

## Arquitectura

```
src/
├── app/                 # entrypoints / composición de pantallas
├── components/          # UI compartida (Modal, etc.)
├── modules/
│   ├── documents/       # upload + polling de progreso
│   └── users/           # tabla, acciones, edición
├── services/            # axios instance + interceptores
├── styles/              # CSS global
└── types/               # contratos ApiResponse
```

## Variables de entorno

Ver [.env.example](./.env.example).

| Variable | Descripción |
|---------|-------------|
| `VITE_API_BASE_URL` | Base URL del backend (ej: `http://localhost:4000/api`) |

## Instalación

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

O desde la raíz del monorepo:

```bash
npm install
npm run dev
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Desarrollo (Vite) |
| `npm run build` | Build producción |
| `npm run preview` | Preview build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Vitest |
| `npm run typecheck` | Typecheck sin emitir |

## Comportamiento clave

- **Upload**: `POST /api/documents/upload` con `multipart/form-data` campo `file`.
- **Progreso**: polling a `GET /api/documents/:id/status`.
- **Tabla usuarios**: `GET /api/users` con búsqueda, filtros y acciones (editar, activar/desactivar, soft delete).

## Docker

```bash
docker build -t record-generator-frontend --build-arg VITE_API_BASE_URL=http://localhost:4000/api .
docker run -p 5173:80 record-generator-frontend
```
