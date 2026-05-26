import type { Gender, User, UserStatus } from '@prisma/client';

export interface UserResponseDto {
  id: string;
  nombre: string;
  email: string;
  phone: string | null;
  age: number | null;
  gender: Gender;
  status: UserStatus;
  documentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    phone: user.phone,
    age: user.age,
    gender: user.gender,
    status: user.status,
    documentId: user.documentId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    deletedAt: user.deletedAt,
  };
}
