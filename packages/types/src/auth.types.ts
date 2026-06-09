import { IUser } from './user.types';

export interface ILoginRequest {
  email: string;
  password: string;
  tenantSlug?: string;
}

export interface IRegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  tenantSlug?: string;
}

export interface IAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: IUser;
}

export interface IJwtPayload {
  sub: string;
  email: string;
  tenantId: string;
  roleId?: string;
  type: 'access' | 'refresh';
}

export interface IOtpVerifyRequest {
  email: string;
  otp: string;
  type: OtpType;
}

export enum OtpType {
  EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
  PASSWORD_RESET = 'PASSWORD_RESET',
  LOGIN = 'LOGIN',
}

export interface IForgotPasswordRequest {
  email: string;
}

export interface IResetPasswordRequest {
  email: string;
  otp: string;
  password: string;
}
