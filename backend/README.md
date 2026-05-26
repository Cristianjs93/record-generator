# Backend — Record Generator API

API REST enterprise construida con Express, Prisma y PostgreSQL para procesar documentos CSV/Excel y gestionar usuarios.

## Stack

- Node.js 20+
- Express 4
- PostgreSQL 16
- Prisma ORM
- TypeScript (strict)
- Zod (validación)
- AWS S3 / Google Gemini

## Arquitectura

```
src/
├── config/           # env, prisma client
├── common/           # errors, response types, shared types
├── modules/
│   ├── documents/    # upload, S3, LLM, processing
│   └── users/        # CRUD, soft delete, filtros
├── middlewares/      # cors, rate limit, validation, errors
├── interceptors/     # request log, response wrapper
├── guards/           # env guards
└── utils/            # logger, pagination, async handler
```

Patrón **MVC modular**: cada módulo expone routes → controller → service → repository.

## Instalación

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con DATABASE_URL y credenciales
npm run db:generate
npm run db:migrate
```

Desde la raíz del monorepo:

```bash
npm install
npm run db:migrate -w backend
```

## Variables de entorno

Ver [.env.example](./.env.example). Obligatorias:

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Connection string PostgreSQL |
| `PRISMA_LOG_QUERIES` | `true` para ver SQL en consola (default: `false`) |
| `PORT` | Puerto API (default 4000) |
| `CORS_ORIGIN` | Origen frontend |

| `GOOGLE_AI_API_KEY` | API Gemini (requerida para extraer usuarios) |

Opcionales:

| Variable | Descripción |
|----------|-------------|
| `AWS_*` | Credenciales S3 (sin ellas se usa almacenamiento local en memoria) |

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Desarrollo con hot reload (tsx watch) |
| `npm run build` | Compila TypeScript → dist/ |
| `npm start` | Producción |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Vitest |
| `npm run db:generate` | prisma generate |
| `npm run db:migrate` | prisma migrate dev |
| `npm run db:studio` | Prisma Studio |

## Endpoints principales

### Documentos

- `POST /api/documents/upload` — multipart `file` (CSV/XLSX)
- `GET /api/documents/:id/status` — progreso 0–100
- `GET /api/documents` — listado paginado
- `GET /api/documents/:id` — detalle

### Usuarios

- `GET /api/users?search=&status=&gender=&page=&limit=`
- `POST /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `PATCH /api/users/:id/deactivate`
- `PATCH /api/users/:id/activate`
- `DELETE /api/users/:id` — soft delete

## Respuestas API

```json
{
  "success": true,
  "data": {},
  "message": "optional",
  "meta": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 },
  "timestamp": "2025-05-26T12:00:00.000Z"
}
```

## Docker

```bash
docker build -t record-generator-api .
docker run -p 4000:4000 --env-file .env record-generator-api
```

O usar `docker compose up` desde la raíz del monorepo.
