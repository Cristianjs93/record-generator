import { z } from 'zod';
import { DocumentStatus } from '@prisma/client';

export const documentListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z.nativeEnum(DocumentStatus).optional(),
});

export type DocumentListQueryDto = z.infer<typeof documentListQuerySchema>;

export const documentIdParamSchema = z.object({
  id: z.string().uuid(),
});

export type DocumentIdParamDto = z.infer<typeof documentIdParamSchema>;
