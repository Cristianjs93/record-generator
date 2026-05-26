import type { DocumentStatus } from '@prisma/client';

export interface DocumentResponseDto {
  id: string;
  fileKey: string;
  originalFilename: string;
  contentType: string;
  status: DocumentStatus;
  progress: number;
  recordCount: number;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentStatusDto {
  id: string;
  status: DocumentStatus;
  progress: number;
  recordCount: number;
  errorMessage: string | null;
  originalFilename: string;
}

export function toDocumentResponse(doc: {
  id: string;
  fileKey: string;
  originalFilename: string;
  contentType: string;
  status: DocumentStatus;
  progress: number;
  recordCount: number;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}): DocumentResponseDto {
  return {
    id: doc.id,
    fileKey: doc.fileKey,
    originalFilename: doc.originalFilename,
    contentType: doc.contentType,
    status: doc.status,
    progress: doc.progress,
    recordCount: doc.recordCount,
    errorMessage: doc.errorMessage,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
