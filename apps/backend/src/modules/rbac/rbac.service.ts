import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { RoleSlug } from '@prisma/client';

const DEFAULT_PERMISSIONS = [
  { resource: 'users', action: 'create', description: 'Create users' },
  { resource: 'users', action: 'read', description: 'Read users' },
  { resource: 'users', action: 'update', description: 'Update users' },
  { resource: 'users', action: 'delete', description: 'Delete users' },
  { resource: 'roles', action: 'create', description: 'Create roles' },
  { resource: 'roles', action: 'read', description: 'Read roles' },
  { resource: 'roles', action: 'update', description: 'Update roles' },
  { resource: 'roles', action: 'delete', description: 'Delete roles' },
  { resource: 'tenants', action: 'read', description: 'Read tenant' },
  { resource: 'tenants', action: 'update', description: 'Update tenant' },
  { resource: 'settings', action: 'read', description: 'Read settings' },
  { resource: 'settings', action: 'update', description: 'Update settings' },
  { resource: 'audit', action: 'read', description: 'Read audit logs' },
  { resource: 'notifications', action: 'read', description: 'Read notifications' },
];

const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  super_admin: DEFAULT_PERMISSIONS.map((p) => `${p.resource}:${p.action}`),
  tenant_owner: DEFAULT_PERMISSIONS.filter((p) =>
    ['users', 'roles', 'tenants', 'settings', 'audit', 'notifications'].includes(p.resource),
  ).map((p) => `${p.resource}:${p.action}`),
  manager: ['users:read', 'users:create', 'users:update', 'settings:read', 'notifications:read'],
  employee: ['users:read', 'settings:read', 'notifications:read'],
  customer: ['users:read'],
};

@Injectable()
export class RbacService {
  private readonly logger = new Logger(RbacService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createRole(dto: CreateRoleDto, tenantId: string) {
    const existing = await this.prisma.role.findFirst({
      where: { slug: dto.slug, tenantId, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException('Role with this slug already exists in tenant');
    }

    const role = await this.prisma.role.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        isSystem: dto.isSystem ?? false,
        tenantId,
      },
    });

    if (dto.permissionIds && dto.permissionIds.length > 0) {
      const permissions = await this.prisma.permission.findMany({
        where: { id: { in: dto.permissionIds } },
      });

      if (permissions.length !== dto.permissionIds.length) {
        throw new NotFoundException('Some permissions not found');
      }

      await this.prisma.rolePermission.createMany({
        data: dto.permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      });
    }

    this.logger.log(`Role created: ${role.id} (${role.slug}) for tenant ${tenantId}`);
    return this.prisma.role.findUnique({
      where: { id: role.id },
      include: { permissions: { include: { permission: true } } },
    });
  }

  async getRoles(tenantId: string) {
    return this.prisma.role.findMany({
      where: { tenantId, deletedAt: null },
      include: {
        _count: { select: { users: true } },
        permissions: { include: { permission: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateRole(id: string, dto: Partial<CreateRoleDto>, tenantId: string) {
    const role = await this.prisma.role.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.isSystem) {
      throw new ConflictException('Cannot modify system roles');
    }

    const updated = await this.prisma.role.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
      },
    });

    return updated;
  }

  async assignPermissions(roleId: string, dto: AssignPermissionDto) {
    const role = await this.prisma.role.findFirst({
      where: { id: roleId, deletedAt: null },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const existingPermissions = await this.prisma.rolePermission.findMany({
      where: { roleId },
    });
    const existingIds = existingPermissions.map((rp) => rp.permissionId);

    const newPermissions = dto.permissionIds.filter(
      (id) => !existingIds.includes(id),
    );

    if (newPermissions.length > 0) {
      await this.prisma.rolePermission.createMany({
        data: newPermissions.map((permissionId) => ({
          roleId,
          permissionId,
        })),
        skipDuplicates: true,
      });
    }

    this.logger.log(`Permissions assigned to role ${roleId}: ${newPermissions.length} new`);
    return this.prisma.role.findUnique({
      where: { id: roleId },
      include: { permissions: { include: { permission: true } } },
    });
  }

  async getPermissions() {
    return this.prisma.permission.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });
  }

  async getRolePermissions(roleId: string) {
    const role = await this.prisma.role.findFirst({
      where: { id: roleId, deletedAt: null },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return this.prisma.rolePermission.findMany({
      where: { roleId },
      include: { permission: true },
    });
  }

  async checkPermission(
    userId: string,
    resource: string,
    action: string,
  ): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user?.role) {
      return false;
    }

    return user.role.permissions.some(
      (rp) =>
        rp.permission.resource === resource && rp.permission.action === action,
    );
  }

  async assignRole(userId: string, roleId: string, tenantId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const role = await this.prisma.role.findFirst({
      where: { id: roleId, tenantId, deletedAt: null },
    });
    if (!role) {
      throw new NotFoundException('Role not found in tenant');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { roleId },
      select: {
        id: true,
        email: true,
        role: { select: { id: true, name: true, slug: true } },
      },
    });

    this.logger.log(`Role ${roleId} assigned to user ${userId}`);
    return updated;
  }

  async seedDefaultRoles(tenantId: string) {
    const existingCount = await this.prisma.role.count({
      where: { tenantId },
    });
    if (existingCount > 0) {
      this.logger.log(`Roles already exist for tenant ${tenantId}, skipping seed`);
      return;
    }

    const allPermissions = await this.prisma.permission.findMany();

    const roles = [
      { name: 'Super Admin', slug: RoleSlug.SUPER_ADMIN, description: 'Full system access', isSystem: true },
      { name: 'Tenant Owner', slug: RoleSlug.TENANT_OWNER, description: 'Tenant administration access', isSystem: true },
      { name: 'Manager', slug: RoleSlug.MANAGER, description: 'Can manage team members and projects', isSystem: true },
      { name: 'Employee', slug: RoleSlug.EMPLOYEE, description: 'Basic employee access', isSystem: true },
      { name: 'Customer', slug: RoleSlug.CUSTOMER, description: 'Limited customer access', isSystem: true },
    ];

    for (const roleData of roles) {
      const role = await this.prisma.role.create({
        data: {
          name: roleData.name,
          slug: roleData.slug,
          description: roleData.description,
          isSystem: roleData.isSystem,
          tenantId,
        },
      });

      const permKeys = ROLE_PERMISSION_MAP[roleData.slug.toLowerCase()] || [];
      const permIds = allPermissions
        .filter((p) => permKeys.includes(`${p.resource}:${p.action}`))
        .map((p) => p.id);

      if (permIds.length > 0) {
        await this.prisma.rolePermission.createMany({
          data: permIds.map((permissionId) => ({
            roleId: role.id,
            permissionId,
          })),
          skipDuplicates: true,
        });
      }

      this.logger.log(`Seeded role: ${roleData.name} with ${permIds.length} permissions`);
    }

    this.logger.log(`Default roles seeded for tenant ${tenantId}`);
  }
}
