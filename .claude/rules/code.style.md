# Estilo de código — Record Generator

## TypeScript

- `strict: true` en todos los tsconfig.
- Preferir `interface` para contratos públicos; `type` para unions y utilidades.
- Exportaciones nombradas en módulos de dominio; default solo en componentes React page-level si aplica.
- Usar `readonly` en propiedades inmutables de DTOs.

## Nomenclatura

| Ámbito | Convención | Ejemplo |
|--------|------------|---------|
| Archivos backend | kebab-case | `user.service.ts` |
| Clases | PascalCase | `UserService` |
| Funciones/vars | camelCase | `findById` |
| Constantes | UPPER_SNAKE | `MAX_FILE_SIZE` |
| Enums Prisma | PascalCase valores SCREAMING_SNAKE | `UserStatus.ACTIVE` |
| Componentes React | PascalCase archivo y export | `UsersTable.tsx` |

## Backend

- Un módulo = una carpeta bajo `src/modules/`.
- Controllers: solo HTTP, delegar a services.
- Services: lógica de negocio, transacciones, orquestación.
- Repositories: único punto de acceso Prisma por entidad.
- DTOs: schemas Zod + tipos inferidos (`z.infer<typeof schema>`).

## Frontend

- Servicios HTTP solo en `src/services/`.
- Estado de servidor: hooks en `src/hooks/` o dentro del módulo.
- Componentes presentacionales vs contenedores: prefijo claro (`UsersTable` vs `UsersPage`).

## Formato

- Prettier: comillas simples, trailing comma ES5, printWidth 100.
- ESLint: sin warnings en CI; `no-explicit-any` error.

## Commits (referencia)

- `feat(module): descripción`
- `fix(module): descripción`
- `chore: descripción`
