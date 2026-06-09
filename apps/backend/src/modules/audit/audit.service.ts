import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditAction } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async log(params: {
    action: AuditAction;
    entity: string;
    entityId?: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    userId?: string;
    tenantId: string;
  }) {
    const auditLog = await this.prisma.auditLog.create({
      data: {
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        metadata: params.metadata || {},
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        userId: params.userId,
        tenantId: params.tenantId,
      },
    });

    this.eventEmitter.emit('audit.log.created', {
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      userId: params.userId,
      tenantId: params.tenantId,
      timestamp: auditLog.createdAt,
    });

    return auditLog;
  }

  async findAll(params: {
    tenantId: string;
    page?: number;
    limit?: number;
    action?: AuditAction;
    entity?: string;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    const { tenantId, page = 1, limit = 20, action, entity, userId, startDate, endDate } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };

    if (action) where.action = action;
    if (entity) where.entity = entity;
    if (userId) where.userId = userId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
