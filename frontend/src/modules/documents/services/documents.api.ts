import { api } from '@/services/api';
import type { ApiResponse } from '@/types/api.types';
import type { DocumentDto, DocumentStatusDto } from '../types/document.types';

export async function uploadDocument(file: File): Promise<DocumentDto> {
  const form = new FormData();
  form.append('file', file);

  const res = await api.post<ApiResponse<DocumentDto>>('/documents/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    validateStatus: () => true,
  });

  const data = res.data as unknown as { success?: boolean; data?: DocumentDto; error?: { message?: string } };
  if (!data?.success || !data.data) {
    // Axios interceptor will not run because validateStatus always true.
    throw new Error(data?.error?.message ?? 'No fue posible subir el archivo.');
  }

  return data.data;
}

export async function getDocumentStatus(id: string): Promise<DocumentStatusDto> {
  const res = await api.get<ApiResponse<DocumentStatusDto>>(`/documents/${id}/status`);
  return res.data.data;
}
