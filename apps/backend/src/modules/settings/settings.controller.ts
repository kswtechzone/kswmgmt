import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { SettingDto } from './dto/setting.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../rbac/guards/roles.guard';
import { Roles } from '../rbac/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin', 'tenant_owner', 'manager')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all settings for tenant' })
  async findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.settingsService.getAll(tenantId);
  }

  @Get(':key')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get setting by key' })
  async findOne(
    @Param('key') key: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.settingsService.get(key, tenantId);
  }

  @Put(':key')
  @UseGuards(RolesGuard)
  @Roles('super_admin', 'tenant_owner')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set/update a setting' })
  async upsert(
    @Param('key') key: string,
    @Body() dto: SettingDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.settingsService.set(key, dto, tenantId);
  }

  @Delete(':key')
  @UseGuards(RolesGuard)
  @Roles('super_admin', 'tenant_owner')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a setting' })
  async remove(
    @Param('key') key: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.settingsService.delete(key, tenantId);
  }
}
