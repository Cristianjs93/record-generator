# Record Generator

Monorepo enterprise full stack para procesar archivos CSV/Excel, almacenarlos en Amazon S3, extraer registros de usuarios con Google Gemini y gestionarlos desde una interfaz React.

## Estructura

```
record-generator/
├── backend/          # API Express + Prisma + PostgreSQL
├── frontend/         # React + Vite + TypeScript
├── docker-compose.yml
├── package.json      # npm workspaces
├── README.md
└── CLAUDE.md         # Guía para asistentes IA
```

## Requisitos

- Node.js ≥ 20
- npm ≥ 10
- PostgreSQL 16 (local o Docker)
- Cuenta AWS (S3) y API key de Google AI (Gemini)

## Instalación rápida

```bash
# Clonar e instalar dependencias del monorepo
npm install

# Variables de entorno
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Base de datos (con Postgres corriendo)
npm run db:generate
npm run db:migrate

# Desarrollo (backend :4000 + frontend :5173)
npm run dev
```

## Scripts raíz

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Backend y frontend en paralelo |
| `npm run build` | Build de ambos paquetes |
| `npm run lint` | ESLint en backend y frontend |
| `npm run format` | Prettier en ambos |
| `npm run test` | Tests en ambos |
| `npm run docker:up` | Levanta Postgres + API + UI |
| `npm run db:migrate` | Prisma migrate (backend) |

## Docker

```bash
# Crear .env en la raíz con credenciales (ver backend/.env.example)
docker compose up --build
```

- API: http://localhost:4000
- Frontend: http://localhost:5173
- Postgres: localhost:5432

## Arquitectura

- **Backend**: MVC modular por dominio (`users`, `documents`), capas controller → service → repository, validación Zod, respuestas estandarizadas, logger por módulo.
- **Frontend**: módulos por feature, servicios Axios centralizados, hooks para estado y polling de progreso.
- **Procesamiento**: upload → S3 → registro Document → job asíncrono con Gemini → usuarios en BD → tabla con CRUD y soft delete.

## Documentación por paquete

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)

## Licencia

Privado — uso interno del equipo.
