export interface ApiResponseMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: ApiResponseMeta;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string;
    details?: unknown;
  };
  timestamp: string;
}

export function successResponse<T>(
  data: T,
  options?: { message?: string; meta?: ApiResponseMeta }
): ApiResponse<T> {
  return {
    success: true,
    data,
    message: options?.message,
    meta: options?.meta,
    timestamp: new Date().toISOString(),
  };
}

export function errorResponse(
  message: string,
  code?: string,
  details?: unknown
): ApiErrorResponse {
  return {
    success: false,
    error: { message, code, details },
    timestamp: new Date().toISOString(),
  };
}
