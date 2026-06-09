export interface IRole {
  id: string;
  name: string;
  slug: RoleSlug;
  description?: string;
  isSystem: boolean;
  permissions: IPermission[];
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPermission {
  id: string;
  name: string;
  slug: string;
  description?: string;
  resource: string;
  action: PermissionAction;
}

export enum PermissionAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  MANAGE = 'MANAGE',
}

export interface IRoleWithPermissions extends IRole {
  permissions: IPermission[];
}

export enum RoleSlug {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  STAFF = 'STAFF',
  CUSTOMER = 'CUSTOMER',
}
