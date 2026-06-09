import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SettingDto } from './dto/setting.dto';

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async get(key: string, tenantId: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { key_tenantId: { key, tenantId } },
    });

    if (!setting) {
      throw new NotFoundException(`Setting "${key}" not found`);
    }

    return setting;
  }

  async set(key: string, dto: SettingDto, tenantId: string) {
    const existing = await this.prisma.setting.findUnique({
      where: { key_tenantId: { key, tenantId } },
    });

    if (existing) {
      const updated = await this.prisma.setting.update({
        where: { id: existing.id },
        data: { value: dto.value },
      });
      this.logger.log(`Setting updated: ${key} for tenant ${tenantId}`);
      return updated;
    }

    const created = await this.prisma.setting.create({
      data: {
        key,
        value: dto.value,
        tenantId,
      },
    });
    this.logger.log(`Setting created: ${key} for tenant ${tenantId}`);
    return created;
  }

  async getAll(tenantId: string) {
    return this.prisma.setting.findMany({
      where: { tenantId },
      orderBy: { key: 'asc' },
    });
  }

  async delete(key: string, tenantId: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { key_tenantId: { key, tenantId } },
    });

    if (!setting) {
      throw new NotFoundException(`Setting "${key}" not found`);
    }

    await this.prisma.setting.delete({
      where: { id: setting.id },
    });

    this.logger.log(`Setting deleted: ${key} for tenant ${tenantId}`);
    return { message: `Setting "${key}" deleted successfully` };
  }
}
