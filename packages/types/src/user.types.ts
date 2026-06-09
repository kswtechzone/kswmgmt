export interface IUser {
  id: string;
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status: UserStatus;
  isVerified: boolean;
  tenantId: string;
  roleId?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export enum UserStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  BLOCKED = 'BLOCKED',
}
