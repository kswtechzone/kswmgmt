export const EventTypes = {
  USER_REGISTERED: 'user.registered',
  OTP_GENERATED: 'otp.generated',
  USER_VERIFIED: 'user.verified',
  USER_LOGGED_IN: 'user.logged_in',
  USER_LOGGED_OUT: 'user.logged_out',
  PASSWORD_RESET_REQUESTED: 'password.reset_requested',
  PASSWORD_RESET_COMPLETED: 'password.reset_completed',
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];

export interface UserRegisteredEvent {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  tenantId: string;
  timestamp: Date;
}

export interface OTPGeneratedEvent {
  userId: string;
  email: string;
  otpCode: string;
  type: string;
  expiresAt: Date;
  timestamp: Date;
}

export interface UserVerifiedEvent {
  userId: string;
  email: string;
  verifiedAt: Date;
  timestamp: Date;
}

export interface UserLoggedInEvent {
  userId: string;
  email: string;
  tenantId: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}
