import type { Document, DocumentStatus, Prisma } from '@prisma/client';
import { prisma } from '../../../config/database.config';

export class DocumentRepository {
  async create(data: Prisma.DocumentCreateInput): Promise<Document> {
    return prisma.document.create({ data });
  }

  async findById(id: string): Promise<Document | null> {
    return prisma.document.findUnique({ where: { id } });
  }

  async update(id: string, data: Prisma.DocumentUpdateInput): Promise<Document> {
    return prisma.document.update({ where: { id }, data });
  }

  async updateProgress(id: string, progress: number, status?: DocumentStatus): Promise<Document> {
    return prisma.document.update({
      where: { id },
      data: {
        progress,
        ...(status ? { status } : {}),
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    where?: Prisma.DocumentWhereInput;
    orderBy?: Prisma.DocumentOrderByWithRelationInput;
  }): Promise<Document[]> {
    return prisma.document.findMany(params);
  }

  async count(where?: Prisma.DocumentWhereInput): Promise<number> {
    return prisma.document.count({ where });
  }
}

export const documentRepository = new DocumentRepository();
