import {
  Injectable,
  BadRequestException,
  Logger,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import Redis from 'ioredis';
import { PrismaService } from '../../prisma/prisma.service';
import { EventTypes } from '../../events/event-types';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  private readonly otpLength: number;
  private readonly otpTtl: number;
  private readonly maxAttempts: number;
  private readonly resendCooldown: number;

  constructor(
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.otpLength = this.configService.get<number>('otp.length') || 6;
    this.otpTtl = this.configService.get<number>('otp.ttl') || 300;
    this.maxAttempts = this.configService.get<number>('otp.maxAttempts') || 5;
    this.resendCooldown = this.configService.get<number>('otp.resendCooldown') || 60;
  }

  async generateOtp(userId: string, email: string, type = 'EMAIL_VERIFICATION') {
    const cooldownKey = `otp:cooldown:${userId}`;
    const hasCooldown = await this.redis.get(cooldownKey);

    if (hasCooldown) {
      const remaining = await this.redis.ttl(cooldownKey);
      throw new BadRequestException(
        `Please wait ${remaining} seconds before requesting a new OTP`,
      );
    }

    const code = this.generateCode();

    const expiresAt = new Date(Date.now() + this.otpTtl * 1000);

    const otpRecord = await this.prisma.otpCode.create({
      data: {
        code,
        userId,
        type,
        maxAttempts: this.maxAttempts,
        expiresAt,
      },
    });

    const redisKey = `otp:${userId}:${type}`;
    await this.redis.setex(redisKey, this.otpTtl, code);
    await this.redis.setex(cooldownKey, this.resendCooldown, '1');

    this.eventEmitter.emit(EventTypes.OTP_GENERATED, {
      userId,
      email,
      otpCode: code,
      type,
      expiresAt,
      timestamp: new Date(),
    });

    this.logger.log(`OTP generated for user ${userId}`);

    return {
      id: otpRecord.id,
      expiresAt,
      message: `OTP sent to ${email}`,
    };
  }

  async verifyOtp(userId: string, code: string, type = 'EMAIL_VERIFICATION') {
    const redisKey = `otp:${userId}:${type}`;
    const cachedCode = await this.redis.get(redisKey);

    if (cachedCode && cachedCode === code) {
      await this.redis.del(redisKey);
      await this.invalidateOtpRecords(userId, type);
      return { valid: true };
    }

    const otpRecord = await this.prisma.otpCode.findFirst({
      where: {
        userId,
        type,
        isValid: true,
        verifiedAt: null,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      throw new BadRequestException('No valid OTP found. Please request a new code.');
    }

    if (otpRecord.attempts >= otpRecord.maxAttempts) {
      await this.prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { isValid: false },
      });

      await this.redis.del(redisKey);

      throw new BadRequestException('Maximum OTP attempts exceeded. Please request a new code.');
    }

    if (otpRecord.code !== code) {
      await this.prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });

      const remaining = otpRecord.maxAttempts - otpRecord.attempts - 1;
      throw new BadRequestException(
        `Invalid OTP code. ${remaining} attempt(s) remaining.`,
      );
    }

    await this.prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { verifiedAt: new Date(), isValid: false },
    });

    await this.redis.del(redisKey);

    this.logger.log(`OTP verified for user ${userId}`);

    return { valid: true };
  }

  async resendOtp(userId: string, email: string, type = 'EMAIL_VERIFICATION') {
    const cooldownKey = `otp:cooldown:${userId}`;
    const hasCooldown = await this.redis.get(cooldownKey);

    if (hasCooldown) {
      const remaining = await this.redis.ttl(cooldownKey);
      throw new BadRequestException(
        `Please wait ${remaining} seconds before requesting a new OTP`,
      );
    }

    await this.invalidateOtpRecords(userId, type);

    return this.generateOtp(userId, email, type);
  }

  private generateCode(): string {
    const min = Math.pow(10, this.otpLength - 1);
    const max = Math.pow(10, this.otpLength) - 1;
    return Math.floor(min + Math.random() * (max - min + 1)).toString();
  }

  private async invalidateOtpRecords(userId: string, type: string) {
    await this.prisma.otpCode.updateMany({
      where: {
        userId,
        type,
        isValid: true,
        verifiedAt: null,
      },
      data: { isValid: false },
    });
  }
}
