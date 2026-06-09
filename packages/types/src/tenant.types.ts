export interface ITenant {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  logo?: string;
  status: TenantStatus;
  config?: ITenantConfig;
  createdAt: string;
  updatedAt: string;
}

export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DISABLED = 'DISABLED',
}

export interface ITenantConfig {
  maxUsers?: number;
  maxStorageGb?: number;
  features?: string[];
  allowedDomains?: string[];
  locale?: string;
  timezone?: string;
}
