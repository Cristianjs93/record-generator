import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types/api.types';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30_000,
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const message =
      error.response?.data?.error?.message ??
      error.message ??
      'Error de red o del servidor. Intenta nuevamente.';

    return Promise.reject(new Error(message));
  }
);
