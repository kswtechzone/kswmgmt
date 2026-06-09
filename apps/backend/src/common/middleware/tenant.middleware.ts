import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);

  constructor(private readonly prisma: PrismaService) {}

  async use(req: Request, _res: Response, next: NextFunction) {
    const tenantId =
      (req.headers['x-tenant-id'] as string) ||
      this.extractFromSubdomain(req);

    if (tenantId) {
      try {
        const isSubdomain = !tenantId.includes('-') && !tenantId.includes('@') && tenantId.length < 50;
        const tenant = await this.prisma.tenant.findFirst({
          where: {
            OR: [
              { id: tenantId },
              { subdomain: tenantId },
              { domain: tenantId },
            ],
          },
        });

        if (tenant) {
          (req as any).tenant = tenant;
          (req as any).tenantId = tenant.id;
        }
      } catch (error) {
        this.logger.warn(`Failed to resolve tenant: ${(error as Error).message}`);
      }
    }

    next();
  }

  private extractFromSubdomain(req: Request): string | null {
    const host = req.headers.host;
    if (!host) return null;

    const parts = host.split('.');
    if (parts.length >= 3) {
      return parts[0];
    }

    return null;
  }
}
