export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'DELETED';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'UNSPECIFIED';

export interface UserDto {
  id: string;
  nombre: string;
  email: string;
  phone: string | null;
  age: number | null;
  gender: Gender;
  status: UserStatus;
  documentId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface UsersListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: UserStatus;
  gender?: Gender;
  documentId?: string;
  sortBy?: 'nombre' | 'email' | 'createdAt' | 'age';
  sortOrder?: 'asc' | 'desc';
}

export interface UpdateUserInput {
  nombre?: string;
  email?: string;
  phone?: string | null;
  age?: number | null;
  gender?: Gender;
}
