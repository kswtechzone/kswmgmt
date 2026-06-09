import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';

export interface NotificationJobData {
  type: 'email' | 'push' | 'in_app';
  recipientId: string;
  recipientEmail?: string;
  title: string;
  message: string;
  metadata?: Record<string, any>;
  tenantId: string;
}

@Injectable()
export class NotificationQueue {
  private readonly logger = new Logger(NotificationQueue.name);

  constructor(
    @InjectQueue('notifications') private readonly notificationsQueue: Queue,
  ) {}

  async send(data: NotificationJobData) {
    const job = await this.notificationsQueue.add('send-notification', data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 100,
      removeOnFail: 50,
    });

    this.logger.log(`Notification job queued: ${job.id} type=${data.type}`);
    return job;
  }
}
