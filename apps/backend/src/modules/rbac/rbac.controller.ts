import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RbacService } from './rbac.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('RBAC')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rbac')
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Post('roles')
  @UseGuards(RolesGuard)
  @Roles('super_admin', 'tenant_owner')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new role' })
  async createRole(
    @Body() dto: CreateRoleDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.rbacService.createRole(dto, tenantId);
  }

  @Get('roles')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List all roles for tenant' })
  async getRoles(@CurrentUser('tenantId') tenantId: string) {
    return this.rbacService.getRoles(tenantId);
  }

  @Patch('roles/:id')
  @UseGuards(RolesGuard)
  @Roles('super_admin', 'tenant_owner')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a role' })
  async updateRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateRoleDto>,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.rbacService.updateRole(id, dto, tenantId);
  }

  @Post('roles/:id/permissions')
  @UseGuards(RolesGuard)
  @Roles('super_admin', 'tenant_owner')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign permissions to a role' })
  async assignPermissions(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignPermissionDto,
  ) {
    return this.rbacService.assignPermissions(id, dto);
  }

  @Get('permissions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all available permissions' })
  async getPermissions() {
    return this.rbacService.getPermissions();
  }
}
