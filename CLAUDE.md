# Record Generator — Guía para asistentes IA

## Visión del proyecto

Monorepo enterprise full stack (TypeScript) que procesa archivos CSV/Excel, los almacena en S3, extrae registros de usuarios mediante Google Gemini y los persiste en PostgreSQL.

## Estructura

```
/backend   → Express + Prisma + MVC modular
/frontend  → React + Vite + Axios
```

## Convenciones

- **Tipado estricto**: evitar `any`; preferir interfaces/DTOs compartidos conceptualmente entre capas.
- **Backend MVC**: `modules/<entidad>/` contiene controller, service, repository, routes, dtos.
- **Respuestas API**: siempre usar `ApiResponse<T>` desde `common/response`.
- **Errores**: lanzar `AppError` con código HTTP; el middleware global los formatea.
- **Logs**: usar `createModuleLogger('nombre-modulo')` — nunca `console.log` en producción.
- **Validación**: Zod en DTOs; `validateBody` / `validateQuery` en rutas.
- **Soft delete**: `deletedAt` en usuarios; no borrar físicamente salvo administración.

## Flujo de carga de documentos

1. `POST /api/documents/upload` — multipart, guarda en S3 + crea `Document` (PENDING).
2. Procesamiento asíncrono: PENDING → UPLOADING → PROCESSING → COMPLETED | FAILED.
3. `GET /api/documents/:id/status` — progreso 0–100 para el progress bar.
4. Al completar, usuarios vinculados al `documentId` disponibles en `GET /api/users`.

## Comandos útiles

```bash
npm install          # raíz (workspaces)
npm run dev          # backend + frontend
npm run db:migrate   # Prisma migrate
npm run docker:up    # stack completo
```

## Reglas de estilo

Ver `.claude/rules/code.style.md`.

## No hacer

- No commitear `.env` ni credenciales.
- No saltarse capas (controller → service → repository).
- No duplicar lógica de validación fuera de DTOs Zod.
