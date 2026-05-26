import { z } from 'zod';
import { Gender, UserStatus } from '@prisma/client';

export const createUserSchema = z.object({
  nombre: z.string().min(1).max(255),
  email: z.string().email().max(320),
  phone: z.string().max(30).optional().nullable(),
  age: z.number().int().min(0).max(150).optional().nullable(),
  gender: z.nativeEnum(Gender).optional(),
  documentId: z.string().uuid().optional().nullable(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema.partial();

export type UpdateUserDto = z.infer<typeof updateUserSchema>;

export const userListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  status: z.nativeEnum(UserStatus).optional(),
  gender: z.nativeEnum(Gender).optional(),
  documentId: z.string().uuid().optional(),
  sortBy: z.enum(['nombre', 'email', 'createdAt', 'age']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export type UserListQueryDto = z.infer<typeof userListQuerySchema>;

export const userIdParamSchema = z.object({
  id: z.string().uuid(),
});

export type UserIdParamDto = z.infer<typeof userIdParamSchema>;
