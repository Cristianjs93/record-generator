import type { Gender } from '@prisma/client';

export interface ParsedUserRecord {
  nombre: string;
  email: string;
  phone?: string;
  age?: number;
  gender?: Gender;
}
