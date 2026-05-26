export type DocumentStatus = 'PENDING' | 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface DocumentDto {
  id: string;
  fileKey: string;
  originalFilename: string;
  contentType: string;
  status: DocumentStatus;
  progress: number;
  recordCount: number;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentStatusDto {
  id: string;
  status: DocumentStatus;
  progress: number;
  recordCount: number;
  errorMessage: string | null;
  originalFilename: string;
}
