import { Injectable, Logger } from '@nestjs/common';
import { NotificationQueue, NotificationJobData } from './notification.queue';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly notificationQueue: NotificationQueue) {}

  async sendEmail(params: {
    recipientId: string;
    recipientEmail: string;
    title: string;
    message: string;
    metadata?: Record<string, any>;
    tenantId: string;
  }) {
    const jobData: NotificationJobData = {
      type: 'email',
      ...params,
    };
    return this.notificationQueue.send(jobData);
  }

  async sendPush(params: {
    recipientId: string;
    title: string;
    message: string;
    metadata?: Record<string, any>;
    tenantId: string;
  }) {
    const jobData: NotificationJobData = {
      type: 'push',
      ...params,
    };
    return this.notificationQueue.send(jobData);
  }

  async sendInApp(params: {
    recipientId: string;
    title: string;
    message: string;
    metadata?: Record<string, any>;
    tenantId: string;
  }) {
    const jobData: NotificationJobData = {
      type: 'in_app',
      ...params,
    };
    return this.notificationQueue.send(jobData);
  }
}
