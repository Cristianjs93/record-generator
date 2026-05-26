import { v4 as uuidv4 } from 'uuid';
import type { Document } from '@prisma/client';
import { DocumentStatus } from '@prisma/client';
import { AppError, NotFoundError } from '../../../common/errors/app.error';
import type { PaginatedResult } from '../../../common/types/pagination.types';
import { parsePagination, toPaginatedResult } from '../../../utils/pagination.util';
import { createModuleLogger } from '../../../utils/logger.factory';
import { documentRepository } from '../repositories/document.repository';
import { s3Service } from '../services/s3.service';
import { llmService } from '../services/llm.service';
import { parseFileToText } from '../services/file-parser.service';
import { userRepository } from '../../users/repositories/user.repository';
import type { DocumentListQueryDto } from '../dtos/document-query.dto';
import type { DocumentStatusDto } from '../dtos/document-response.dto';

const logger = createModuleLogger('document-service');

export interface UploadFileInput {
  buffer: Buffer;
  originalFilename: string;
  contentType: string;
}

export class DocumentService {
  async uploadAndProcess(input: UploadFileInput): Promise<Document> {
    const fileKey = `uploads/${uuidv4()}/${input.originalFilename}`;

    const document = await documentRepository.create({
      fileKey,
      originalFilename: input.originalFilename,
      contentType: input.contentType,
      status: DocumentStatus.PENDING,
      progress: 0,
    });

    void this.processDocumentAsync(document.id, input.buffer);

    return document;
  }

  private async processDocumentAsync(documentId: string, buffer: Buffer): Promise<void> {
    try {
      const doc = await documentRepository.findById(documentId);
      if (!doc) return;

      // Importante: primero procesamos y persistimos usuarios. Subimos a S3 únicamente si todo salió bien.
      await documentRepository.updateProgress(documentId, 10, DocumentStatus.PROCESSING);

      const rawText = parseFileToText(buffer, doc.contentType, doc.originalFilename);
      await documentRepository.updateProgress(documentId, 30);

      const parsedUsers = await llmService.extractUsers(rawText);
      await documentRepository.updateProgress(documentId, 55);

      if (parsedUsers.length > 0) {
        await userRepository.createMany(
          parsedUsers.map((u) => ({
            nombre: u.nombre,
            email: u.email,
            phone: u.phone,
            age: u.age,
            gender: u.gender ?? 'UNSPECIFIED',
            documentId,
          }))
        );
      }

      await documentRepository.updateProgress(documentId, 80, DocumentStatus.UPLOADING);
      await s3Service.uploadFile(doc.fileKey, buffer, doc.contentType);

      await documentRepository.update(documentId, {
        status: DocumentStatus.COMPLETED,
        progress: 100,
        recordCount: parsedUsers.length,
      });

      logger.info('Document processed successfully', {
        documentId,
        recordCount: parsedUsers.length,
      });
    } catch (error) {
      const errorMessage =
        error instanceof AppError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Error desconocido al procesar el documento';

      logger.failure('Procesamiento de documento fallido', {
        cause: error,
        meta: { documentId, userMessage: errorMessage },
      });
      await documentRepository.update(documentId, {
        status: DocumentStatus.FAILED,
        progress: 0,
        errorMessage,
      });
    }
  }

  async getStatus(id: string): Promise<DocumentStatusDto> {
    const doc = await documentRepository.findById(id);
    if (!doc) throw new NotFoundError('Document', id);

    return {
      id: doc.id,
      status: doc.status,
      progress: doc.progress,
      recordCount: doc.recordCount,
      errorMessage: doc.errorMessage,
      originalFilename: doc.originalFilename,
    };
  }

  async findById(id: string): Promise<Document> {
    const doc = await documentRepository.findById(id);
    if (!doc) throw new NotFoundError('Document', id);
    return doc;
  }

  async list(query: DocumentListQueryDto): Promise<PaginatedResult<Document>> {
    const pagination = parsePagination(query);
    const where = query.status ? { status: query.status } : undefined;

    const [items, total] = await Promise.all([
      documentRepository.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      documentRepository.count(where),
    ]);

    return toPaginatedResult(items, total, pagination);
  }
}

export const documentService = new DocumentService();
