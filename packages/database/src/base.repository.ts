import { PrismaClient, Prisma } from '@prisma/client';

type DelegateWithModel = {
  findMany: (args: unknown) => unknown;
  findUnique: (args: unknown) => unknown;
  create: (args: unknown) => unknown;
  update: (args: unknown) => unknown;
  delete: (args: unknown) => unknown;
  count: (args: unknown) => Promise<number>;
};

export abstract class BaseRepository<T, D extends DelegateWithModel> {
  protected prisma: PrismaClient;
  protected delegate: D;
  protected modelName: string;

  constructor(prisma: PrismaClient, delegate: D, modelName: string) {
    this.prisma = prisma;
    this.delegate = delegate;
    this.modelName = modelName;
  }

  async findAll(params?: {
    where?: Record<string, unknown>;
    orderBy?: Record<string, 'asc' | 'desc'>;
    skip?: number;
    take?: number;
    include?: Record<string, unknown>;
  }): Promise<T[]> {
    return (await this.delegate.findMany(params ?? {})) as T[];
  }

  async findById(
    id: string,
    include?: Record<string, unknown>,
  ): Promise<T | null> {
    return (await this.delegate.findUnique({
      where: { id } as Record<string, unknown>,
      include,
    })) as T | null;
  }

  async create(data: Partial<T>): Promise<T> {
    return (await this.delegate.create({
      data,
    })) as T;
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    return (await this.delegate.update({
      where: { id } as Record<string, unknown>,
      data,
    })) as T;
  }

  async delete(id: string): Promise<T> {
    return (await this.delegate.delete({
      where: { id } as Record<string, unknown>,
    })) as T;
  }

  async softDelete(
    id: string,
    updateDelegate?: (id: string) => Promise<T>,
  ): Promise<T> {
    if (updateDelegate) {
      return updateDelegate(id);
    }
    return (await this.delegate.update({
      where: { id } as Record<string, unknown>,
      data: { deletedAt: new Date() } as Record<string, unknown>,
    })) as T;
  }

  async count(params?: { where?: Record<string, unknown> }): Promise<number> {
    return this.delegate.count(params ?? {});
  }
}
