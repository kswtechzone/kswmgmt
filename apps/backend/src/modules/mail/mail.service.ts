import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../../prisma/prisma.service';
import { getOtpEmailHtml } from './templates/otp.template';
import { getWelcomeEmailHtml } from './templates/welcome.template';
import { getPasswordResetEmailHtml } from './templates/password-reset.template';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const user = this.configService.get<string>('smtp.user');
    const pass = this.configService.get<string>('smtp.pass');

    if (user && pass) {
      this.transporter = nodemailer.createTransport({
        host: this.configService.get<string>('smtp.host'),
        port: this.configService.get<number>('smtp.port'),
        secure: this.configService.get<boolean>('smtp.secure'),
        auth: { user, pass },
      });

      this.logger.log('Mail transporter initialized with SMTP');
    } else {
      this.logger.warn('SMTP credentials not configured. Using ethereal test account.');

      nodemailer.createTestAccount().then((account) => {
        this.transporter = nodemailer.createTransport({
          host: account.smtp.host,
          port: account.smtp.port,
          secure: account.smtp.secure,
          auth: { user: account.user, pass: account.pass },
        });
        this.logger.log(`Ethereal test account created: ${account.user}`);
      });
    }
  }

  private getFromAddress(): string {
    return `"${this.configService.get<string>('smtp.fromName')}" <${this.configService.get<string>('smtp.fromEmail')}>`;
  }

  private async logEmail(to: string, subject: string, template?: string, metadata?: any) {
    try {
      await this.prisma.emailLog.create({
        data: { to, subject, template, metadata, status: 'SENT' },
      });
    } catch (error) {
      this.logger.warn(`Failed to log email: ${(error as Error).message}`);
    }
  }

  async sendMail(options: {
    to: string;
    subject: string;
    html: string;
    template?: string;
    metadata?: any;
  }) {
    if (!this.transporter) {
      this.logger.warn('Transporter not initialized, skipping email');
      return;
    }

    try {
      const info = await this.transporter.sendMail({
        from: this.getFromAddress(),
        to: options.to,
        subject: options.subject,
        html: options.html,
      });

      this.logger.log(`Email sent: ${info.messageId} to ${options.to}`);

      if (info.messageId) {
        const testUrl = nodemailer.getTestMessageUrl(info);
        if (testUrl) {
          this.logger.log(`Preview URL: ${testUrl}`);
        }
      }

      await this.logEmail(options.to, options.subject, options.template, options.metadata);

      return info;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}: ${(error as Error).message}`);

      await this.prisma.emailLog.create({
        data: {
          to: options.to,
          subject: options.subject,
          template: options.template,
          status: 'FAILED',
          error: (error as Error).message,
          metadata: options.metadata,
        },
      });

      throw error;
    }
  }

  async sendOtpEmail(to: string, otpCode: string, firstName?: string) {
    const expiresInMinutes = this.configService.get<number>('otp.ttl') / 60 || 5;

    return this.sendMail({
      to,
      subject: 'Your KSWMS Email Verification Code',
      html: getOtpEmailHtml(otpCode, expiresInMinutes),
      template: 'otp',
      metadata: { firstName, otpCode },
    });
  }

  async sendWelcomeEmail(to: string, firstName?: string) {
    const loginUrl = `${this.configService.get<string>('frontendUrl')}/login`;

    return this.sendMail({
      to,
      subject: 'Welcome to KSWMS - Account Verified',
      html: getWelcomeEmailHtml(firstName || '', loginUrl),
      template: 'welcome',
      metadata: { firstName },
    });
  }

  async sendPasswordResetEmail(to: string, resetToken: string, firstName?: string) {
    const resetUrl = `${this.configService.get<string>('frontendUrl')}/reset-password?token=${resetToken}`;
    const expiresInHours = 1;

    return this.sendMail({
      to,
      subject: 'Reset Your KSWMS Password',
      html: getPasswordResetEmailHtml(firstName || '', resetUrl, expiresInHours),
      template: 'password-reset',
      metadata: { firstName, resetToken },
    });
  }
}
