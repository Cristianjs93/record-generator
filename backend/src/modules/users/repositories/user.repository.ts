import type { Gender, Prisma, User, UserStatus } from '@prisma/client';
import { prisma } from '../../../config/database.config';

export class UserRepository {
  async create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  async createMany(
    data: Array<{
      nombre: string;
      email: string;
      phone?: string;
      age?: number;
      gender?: Gender;
      documentId?: string;
    }>
  ): Promise<number> {
    const result = await prisma.user.createMany({ data, skipDuplicates: true });
    return result.count;
  }

  async findById(id: string, includeDeleted = false): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        id,
        ...(includeDeleted ? {} : { deletedAt: null }),
      },
    });
  }

  async findMany(params: {
    skip: number;
    take: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<User[]> {
    return prisma.user.findMany(params);
  }

  async count(where?: Prisma.UserWhereInput): Promise<number> {
    return prisma.user.count({ where });
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'DELETED' as UserStatus,
      },
    });
  }

  async deactivate(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE' as UserStatus },
    });
  }

  async activate(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { status: 'ACTIVE' as UserStatus },
    });
  }
}

export const userRepository = new UserRepository();
