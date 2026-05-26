import { api } from '@/services/api';
import type { ApiResponse, ApiResponseMeta } from '@/types/api.types';
import type { UpdateUserInput, UserDto, UsersListQuery } from '../types/user.types';

export interface UsersListResult {
  items: UserDto[];
  meta?: ApiResponseMeta;
}

function toQueryParams(query: UsersListQuery): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue;
    params[k] = String(v);
  }
  return params;
}

export async function listUsers(query: UsersListQuery): Promise<UsersListResult> {
  const res = await api.get<ApiResponse<UserDto[]>>('/users', { params: toQueryParams(query) });
  return { items: res.data.data, meta: res.data.meta };
}

export async function updateUser(id: string, input: UpdateUserInput): Promise<UserDto> {
  const res = await api.put<ApiResponse<UserDto>>(`/users/${id}`, input);
  return res.data.data;
}

export async function deactivateUser(id: string): Promise<UserDto> {
  const res = await api.patch<ApiResponse<UserDto>>(`/users/${id}/deactivate`);
  return res.data.data;
}

export async function activateUser(id: string): Promise<UserDto> {
  const res = await api.patch<ApiResponse<UserDto>>(`/users/${id}/activate`);
  return res.data.data;
}

export async function softDeleteUser(id: string): Promise<UserDto> {
  const res = await api.delete<ApiResponse<UserDto>>(`/users/${id}`);
  return res.data.data;
}
