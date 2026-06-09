import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { MailService } from './mail.service';
import { EventTypes } from '../../events/event-types';

@Injectable()
export class MailEventListener {
  private readonly logger = new Logger(MailEventListener.name);

  constructor(private readonly mailService: MailService) {}

  @OnEvent(EventTypes.USER_REGISTERED)
  async handleUserRegistered(payload: { email: string; firstName?: string; userId: string }) {
    this.logger.log(`Handling USER_REGISTERED event for ${payload.email}`);
  }

  @OnEvent(EventTypes.OTP_GENERATED)
  async handleOtpGenerated(payload: { email: string; otpCode: string; firstName?: string }) {
    this.logger.log(`Handling OTP_GENERATED event for ${payload.email}`);
    await this.mailService.sendOtpEmail(payload.email, payload.otpCode, payload.firstName);
  }

  @OnEvent(EventTypes.USER_VERIFIED)
  async handleUserVerified(payload: { email: string; firstName?: string }) {
    this.logger.log(`Handling USER_VERIFIED event for ${payload.email}`);
    await this.mailService.sendWelcomeEmail(payload.email, payload.firstName);
  }

  @OnEvent(EventTypes.PASSWORD_RESET_REQUESTED)
  async handlePasswordResetRequested(payload: { email: string; resetToken: string; firstName?: string }) {
    this.logger.log(`Handling PASSWORD_RESET_REQUESTED event for ${payload.email}`);
    await this.mailService.sendPasswordResetEmail(payload.email, payload.resetToken, payload.firstName);
  }
}
