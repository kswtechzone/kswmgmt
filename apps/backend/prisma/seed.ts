import { PrismaClient, RoleSlug, TenantStatus, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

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

async function main() {
  console.log('🌱 Starting seed...');

  // Clean existing data
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.user.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.tenant.deleteMany();

  console.log('✓ Cleaned existing data');

  // Seed permissions
  const permissions = await Promise.all(
    DEFAULT_PERMISSIONS.map((perm) =>
      prisma.permission.create({
        data: {
          resource: perm.resource,
          action: perm.action,
          description: perm.description,
        },
      }),
    ),
  );
  console.log(`✓ Created ${permissions.length} permissions`);

  const permMap: Record<string, string> = {};
  for (const perm of permissions) {
    permMap[`${perm.resource}:${perm.action}`] = perm.id;
  }

  // Create demo tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Demo Company',
      slug: 'demo-company',
      subdomain: 'demo',
      domain: 'demo.kswms.cloud',
      primaryColor: '#2563eb',
      secondaryColor: '#1e40af',
      status: TenantStatus.ACTIVE,
      config: {
        timezone: 'UTC',
        currency: 'USD',
        dateFormat: 'YYYY-MM-DD',
      },
    },
  });
  console.log(`✓ Created demo tenant: ${tenant.name} (${tenant.id})`);

  // Create default roles
  const rolesData = [
    { name: 'Super Admin', slug: RoleSlug.SUPER_ADMIN, description: 'Full system access', isSystem: true },
    { name: 'Tenant Owner', slug: RoleSlug.TENANT_OWNER, description: 'Tenant administration access', isSystem: true },
    { name: 'Manager', slug: RoleSlug.MANAGER, description: 'Can manage team members and projects', isSystem: true },
    { name: 'Employee', slug: RoleSlug.EMPLOYEE, description: 'Basic employee access', isSystem: true },
    { name: 'Customer', slug: RoleSlug.CUSTOMER, description: 'Limited customer access', isSystem: true },
  ];

  const roles = [];
  for (const roleData of rolesData) {
    const role = await prisma.role.create({
      data: {
        name: roleData.name,
        slug: roleData.slug,
        description: roleData.description,
        isSystem: roleData.isSystem,
        tenantId: tenant.id,
      },
    });

    const permKeys = ROLE_PERMISSION_MAP[roleData.slug.toLowerCase()] || [];
    const permissionIds = permKeys
      .filter((key) => permMap[key])
      .map((key) => permMap[key]);

    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      });
    }

    roles.push(role);
    console.log(`  ✓ Created role: ${role.name} with ${permissionIds.length} permissions`);
  }

  // Find super_admin and employee role IDs
  const superAdminRole = roles.find((r) => r.slug === RoleSlug.SUPER_ADMIN);
  const employeeRole = roles.find((r) => r.slug === RoleSlug.EMPLOYEE);

  // Create demo super admin user
  const passwordHash = await bcrypt.hash('Admin@123', 12);

  const superAdmin = await prisma.user.create({
    data: {
      email: 'admin@kswms.cloud',
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      status: UserStatus.ACTIVE,
      isVerified: true,
      tenantId: tenant.id,
      roleId: superAdminRole!.id,
    },
  });
  console.log(`✓ Created super admin: ${superAdmin.email}`);

  // Create demo employee user
  const employeePasswordHash = await bcrypt.hash('Employee@123', 12);

  const employee = await prisma.user.create({
    data: {
      email: 'employee@demo.com',
      passwordHash: employeePasswordHash,
      firstName: 'John',
      lastName: 'Employee',
      status: UserStatus.ACTIVE,
      isVerified: true,
      tenantId: tenant.id,
      roleId: employeeRole!.id,
    },
  });
  console.log(`✓ Created demo employee: ${employee.email}`);

  // Create default settings
  await prisma.setting.createMany({
    data: [
      {
        key: 'company_name',
        value: '"Demo Company"',
        tenantId: tenant.id,
      },
      {
        key: 'timezone',
        value: '"UTC"',
        tenantId: tenant.id,
      },
      {
        key: 'currency',
        value: '"USD"',
        tenantId: tenant.id,
      },
      {
        key: 'business_hours',
        value: '{"monday":{"start":"09:00","end":"17:00"},"friday":{"start":"09:00","end":"17:00"}}',
        tenantId: tenant.id,
      },
    ],
  });
  console.log('✓ Created default settings');

  console.log('\n✅ Seed completed successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Tenant:        demo-company');
  console.log(`  Tenant ID:     ${tenant.id}`);
  console.log('  Super Admin:   admin@kswms.cloud / Admin@123');
  console.log('  Employee:      employee@demo.com / Employee@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
