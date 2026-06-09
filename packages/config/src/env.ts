import dotenv from 'dotenv';

dotenv.config();

export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

export interface JwtConfig {
  secret: string;
  refreshSecret: string;
  expiry: string;
  refreshExpiry: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  password: string;
}

export interface OtpConfig {
  length: number;
  expiry: number;
  maxAttempts: number;
  cooldown: number;
}

export interface AppConfig {
  port: number;
  nodeEnv: string;
  frontendUrl: string;
}

function envString(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function envNumber(key: string, defaultValue?: number): number {
  const raw = process.env[key];
  if (raw === undefined || raw === '') {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid number for environment variable: ${key}`);
  }
  return parsed;
}

export const appConfig: AppConfig = {
  port: envNumber('PORT', 4000),
  nodeEnv: envString('NODE_ENV', 'development'),
  frontendUrl: envString('FRONTEND_URL', 'http://localhost:3000'),
};

export const databaseConfig: DatabaseConfig = {
  host: envString('DB_HOST', 'localhost'),
  port: envNumber('DB_PORT', 5432),
  user: envString('DB_USER', 'postgres'),
  password: envString('DB_PASSWORD', 'postgres'),
  database: envString('DB_NAME', 'kswms'),
};

export const jwtConfig: JwtConfig = {
  secret: envString('JWT_SECRET', 'dev-jwt-secret'),
  refreshSecret: envString('JWT_REFRESH_SECRET', 'dev-jwt-refresh-secret'),
  expiry: envString('JWT_EXPIRY', '15m'),
  refreshExpiry: envString('JWT_REFRESH_EXPIRY', '7d'),
};

export const smtpConfig: SmtpConfig = {
  host: envString('SMTP_HOST', 'localhost'),
  port: envNumber('SMTP_PORT', 587),
  user: envString('SMTP_USER', ''),
  pass: envString('SMTP_PASS', ''),
  from: envString('SMTP_FROM', 'noreply@kswms.com'),
};

export const redisConfig: RedisConfig = {
  host: envString('REDIS_HOST', 'localhost'),
  port: envNumber('REDIS_PORT', 6379),
  password: envString('REDIS_PASSWORD', ''),
};

export const otpConfig: OtpConfig = {
  length: envNumber('OTP_LENGTH', 6),
  expiry: envNumber('OTP_EXPIRY', 300),
  maxAttempts: envNumber('OTP_MAX_ATTEMPTS', 5),
  cooldown: envNumber('OTP_COOLDOWN', 60),
};
