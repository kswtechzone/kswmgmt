import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantService {
  private readonly logger = new Logger(TenantService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createTenant(dto: CreateTenantDto) {
    const existingSlug = await this.prisma.tenant.findUnique({
      where: { slug: dto.slug },
    });
    if (existingSlug) {
      throw new ConflictException('Tenant slug already exists');
    }

    if (dto.subdomain) {
      const existingSubdomain = await this.prisma.tenant.findUnique({
        where: { subdomain: dto.subdomain },
      });
      if (existingSubdomain) {
        throw new ConflictException('Subdomain already in use');
      }
    }

    if (dto.domain) {
      const existingDomain = await this.prisma.tenant.findUnique({
        where: { domain: dto.domain },
      });
      if (existingDomain) {
        throw new ConflictException('Domain already in use');
      }
    }

    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        subdomain: dto.subdomain,
        domain: dto.domain,
        logo: dto.logo,
        favicon: dto.favicon,
        primaryColor: dto.primaryColor,
        secondaryColor: dto.secondaryColor,
        status: dto.status || 'TRIAL',
        config: dto.config || {},
      },
    });

    this.logger.log(`Tenant created: ${tenant.id} (${tenant.slug})`);
    return tenant;
  }

  async getTenant(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: {
        _count: { select: { users: true, roles: true } },
      },
    });

    if (!tenant || tenant.deletedAt) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async updateTenant(id: string, dto: UpdateTenantDto) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant || tenant.deletedAt) {
      throw new NotFoundException('Tenant not found');
    }

    if (dto.domain) {
      const existingDomain = await this.prisma.tenant.findFirst({
        where: { domain: dto.domain, id: { not: id } },
      });
      if (existingDomain) {
        throw new ConflictException('Domain already in use');
      }
    }

    const updated = await this.prisma.tenant.update({
      where: { id },
      data: dto,
    });

    this.logger.log(`Tenant updated: ${id}`);
    return updated;
  }

  async deleteTenant(id: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant || tenant.deletedAt) {
      throw new NotFoundException('Tenant not found');
    }

    await this.prisma.tenant.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    this.logger.log(`Tenant soft-deleted: ${id}`);
    return { message: 'Tenant deleted successfully' };
  }

  async resolveTenantBySubdomain(subdomain: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { subdomain },
    });

    if (!tenant || tenant.deletedAt) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async resolveTenantByDomain(domain: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { domain },
    });

    if (!tenant || tenant.deletedAt) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }
}
