import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { EventTypes } from '../../events/event-types';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async register(dto: RegisterDto, tenantId?: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const resolvedTenantId = tenantId || (await this.getDefaultTenantId());

    const role = await this.prisma.role.findFirst({
      where: { slug: 'CUSTOMER', tenantId: resolvedTenantId },
    });

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        status: 'PENDING',
        isVerified: false,
        tenantId: resolvedTenantId,
        roleId: role?.id || null,
      },
    });

    const otpCode = await this.generateOtpForUser(user.id);

    this.eventEmitter.emit(EventTypes.USER_REGISTERED, {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      tenantId: user.tenantId,
      timestamp: new Date(),
    });

    this.eventEmitter.emit(EventTypes.OTP_GENERATED, {
      userId: user.id,
      email: user.email,
      otpCode: otpCode.code,
      type: 'EMAIL_VERIFICATION',
      expiresAt: otpCode.expiresAt,
      timestamp: new Date(),
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      message: 'Registration successful. Please verify your email with the OTP sent.',
    };
  }

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === 'SUSPENDED' || user.status === 'BLOCKED') {
      throw new UnauthorizedException('Account is suspended or blocked');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.tenantId, user.role?.slug || 'CUSTOMER');

    await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshToken: tokens.refreshToken,
        userAgent: userAgent || null,
        ipAddress: ipAddress || null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    if (user.status === 'PENDING') {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { status: 'ACTIVE' },
      });
    }

    this.eventEmitter.emit(EventTypes.USER_LOGGED_IN, {
      userId: user.id,
      email: user.email,
      tenantId: user.tenantId,
      ipAddress,
      userAgent,
      timestamp: new Date(),
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        isVerified: user.isVerified,
        role: user.role?.slug || 'CUSTOMER',
        tenantId: user.tenantId,
      },
      ...tokens,
    };
  }

  async logout(userId: string, refreshToken: string) {
    await this.prisma.session.updateMany({
      where: { userId, refreshToken, isValid: true },
      data: { isValid: false },
    });

    await this.prisma.refreshToken.updateMany({
      where: { userId, token: refreshToken, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    this.eventEmitter.emit(EventTypes.USER_LOGGED_OUT, {
      userId,
      timestamp: new Date(),
    });

    return { message: 'Logged out successfully' };
  }

  async refreshToken(oldRefreshToken: string, ipAddress?: string, userAgent?: string) {
    const session = await this.prisma.session.findFirst({
      where: { refreshToken: oldRefreshToken, isValid: true },
      include: { user: { include: { role: true } } },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    await this.prisma.session.update({
      where: { id: session.id },
      data: { isValid: false },
    });

    const tokens = await this.generateTokens(
      session.user.id,
      session.user.email,
      session.user.tenantId,
      session.user.role?.slug || 'CUSTOMER',
    );

    await this.prisma.session.create({
      data: {
        userId: session.user.id,
        refreshToken: tokens.refreshToken,
        userAgent: userAgent || session.userAgent,
        ipAddress: ipAddress || session.ipAddress,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return tokens;
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      return { message: 'If the email exists, a reset link has been sent.' };
    }

    const resetToken = uuidv4();
    const hashedToken = await bcrypt.hash(resetToken, 10);

    await this.prisma.refreshToken.create({
      data: {
        token: hashedToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    this.eventEmitter.emit(EventTypes.PASSWORD_RESET_REQUESTED, {
      userId: user.id,
      email: user.email,
      resetToken,
      timestamp: new Date(),
    });

    return {
      message: 'If the email exists, a reset link has been sent.',
      resetToken,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const refreshTokens = await this.prisma.refreshToken.findMany({
      where: { revokedAt: null },
      include: { user: true },
    });

    let matchingToken: any = null;
    for (const rt of refreshTokens) {
      const isValid = await bcrypt.compare(token, rt.token);
      if (isValid) {
        matchingToken = rt;
        break;
      }
    }

    if (!matchingToken || matchingToken.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: matchingToken.userId },
        data: { passwordHash },
      }),
      this.prisma.refreshToken.update({
        where: { id: matchingToken.id },
        data: { revokedAt: new Date() },
      }),
      this.prisma.session.updateMany({
        where: { userId: matchingToken.userId, isValid: true },
        data: { isValid: false },
      }),
    ]);

    this.eventEmitter.emit(EventTypes.PASSWORD_RESET_COMPLETED, {
      userId: matchingToken.userId,
      email: matchingToken.user.email,
      timestamp: new Date(),
    });

    return { message: 'Password has been reset successfully' };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        status: true,
        isVerified: true,
        lastLoginAt: true,
        tenantId: true,
        roleId: true,
        createdAt: true,
        role: { select: { slug: true, name: true } },
        tenant: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  async verifyOtp(email: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const otpRecord = await this.prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        code,
        isValid: true,
        verifiedAt: null,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      const recentAttempts = await this.prisma.otpCode.findFirst({
        where: {
          userId: user.id,
          isValid: true,
          verifiedAt: null,
          createdAt: { gte: new Date(Date.now() - 5 * 60 * 1000) },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (recentAttempts && recentAttempts.attempts >= recentAttempts.maxAttempts - 1) {
        await this.prisma.otpCode.update({
          where: { id: recentAttempts.id },
          data: { isValid: false },
        });
        throw new BadRequestException('Maximum OTP attempts exceeded. Request a new code.');
      }

      if (recentAttempts) {
        await this.prisma.otpCode.update({
          where: { id: recentAttempts.id },
          data: { attempts: { increment: 1 } },
        });
      }

      throw new BadRequestException('Invalid or expired OTP code');
    }

    await this.prisma.$transaction([
      this.prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { verifiedAt: new Date(), isValid: false },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true, status: 'ACTIVE' },
      }),
    ]);

    if (!user.isVerified) {
      this.eventEmitter.emit(EventTypes.USER_VERIFIED, {
        userId: user.id,
        email: user.email,
        verifiedAt: new Date(),
        timestamp: new Date(),
      });
    }

    return { message: 'Email verified successfully' };
  }

  private async generateTokens(userId: string, email: string, tenantId: string, role: string) {
    const payload = { sub: userId, email, tenantId, role };
    const tokenId = uuidv4();

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: this.configService.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwtService.signAsync(
        { ...payload, tokenId },
        {
          secret: this.configService.get<string>('jwt.refreshSecret'),
          expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async generateOtpForUser(userId: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(
      Date.now() + (this.configService.get<number>('otp.ttl') || 300) * 1000,
    );

    return this.prisma.otpCode.create({
      data: {
        code,
        userId,
        type: 'EMAIL_VERIFICATION',
        expiresAt,
        maxAttempts: this.configService.get<number>('otp.maxAttempts') || 5,
      },
    });
  }

  private async getDefaultTenantId(): Promise<string> {
    const tenant = await this.prisma.tenant.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'asc' },
    });

    if (!tenant) {
      const created = await this.prisma.tenant.create({
        data: {
          name: 'Default Tenant',
          slug: 'default',
          status: 'ACTIVE',
        },
      });
      return created.id;
    }

    return tenant.id;
  }
}
