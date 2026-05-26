import type { Prisma, User } from '@prisma/client';
import { NotFoundError } from '../../../common/errors/app.error';
import type { PaginatedResult } from '../../../common/types/pagination.types';
import { parsePagination, toPaginatedResult } from '../../../utils/pagination.util';
import { createModuleLogger } from '../../../utils/logger.factory';
import { userRepository } from '../repositories/user.repository';
import type { CreateUserDto, UpdateUserDto, UserListQueryDto } from '../dtos/user.dto';

const logger = createModuleLogger('user-service');

export class UserService {
  async create(dto: CreateUserDto): Promise<User> {
    const user = await userRepository.create({
      nombre: dto.nombre,
      email: dto.email,
      phone: dto.phone ?? undefined,
      age: dto.age ?? undefined,
      gender: dto.gender,
      document: dto.documentId ? { connect: { id: dto.documentId } } : undefined,
    });
    logger.info('User created', { userId: user.id });
    return user;
  }

  async findById(id: string): Promise<User> {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User', id);
    return user;
  }

  async list(query: UserListQueryDto): Promise<PaginatedResult<User>> {
    const pagination = parsePagination(query);
    const where = this.buildWhereClause(query);
    const orderBy: Prisma.UserOrderByWithRelationInput = {
      [query.sortBy ?? 'createdAt']: query.sortOrder ?? 'desc',
    };

    const [items, total] = await Promise.all([
      userRepository.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        where,
        orderBy,
      }),
      userRepository.count(where),
    ]);

    return toPaginatedResult(items, total, pagination);
  }

  private buildWhereClause(query: UserListQueryDto): Prisma.UserWhereInput {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
    };

    if (query.status) where.status = query.status;
    if (query.gender) where.gender = query.gender;
    if (query.documentId) where.documentId = query.documentId;

    if (query.search) {
      where.OR = [
        { nombre: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.findById(id);
    const user = await userRepository.update(id, {
      ...(dto.nombre !== undefined && { nombre: dto.nombre }),
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.phone !== undefined && { phone: dto.phone }),
      ...(dto.age !== undefined && { age: dto.age }),
      ...(dto.gender !== undefined && { gender: dto.gender }),
      ...(dto.documentId !== undefined && {
        document: dto.documentId ? { connect: { id: dto.documentId } } : { disconnect: true },
      }),
    });
    logger.info('User updated', { userId: id });
    return user;
  }

  async softDelete(id: string): Promise<User> {
    await this.findById(id);
    const user = await userRepository.softDelete(id);
    logger.info('User soft deleted', { userId: id });
    return user;
  }

  async deactivate(id: string): Promise<User> {
    await this.findById(id);
    const user = await userRepository.deactivate(id);
    logger.info('User deactivated', { userId: id });
    return user;
  }

  async activate(id: string): Promise<User> {
    await this.findById(id);
    const user = await userRepository.activate(id);
    logger.info('User activated', { userId: id });
    return user;
  }
}

export const userService = new UserService();
