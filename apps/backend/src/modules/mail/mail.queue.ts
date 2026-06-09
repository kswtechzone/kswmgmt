import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Queue, Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { MailService } from './mail.service';

export interface EmailJobData {
  to: string;
  subject: string;
  html: string;
  template?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class MailQueue {
  private readonly logger = new Logger(MailQueue.name);

  constructor(
    @InjectQueue('emails') private readonly emailsQueue: Queue,
  ) {}

  async send(data: EmailJobData) {
    const job = await this.emailsQueue.add('send-email', data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 100,
      removeOnFail: 50,
    });

    this.logger.log(`Email job queued: ${job.id} to=${data.to}`);
    return job;
  }
}

@Processor('emails')
export class EmailJobProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailJobProcessor.name);

  constructor(private readonly mailService: MailService) {
    super();
  }

  async process(job: Job<EmailJobData>): Promise<void> {
    this.logger.log(`Processing email job ${job.id} to=${job.data.to}`);

    try {
      await this.mailService.sendMail({
        to: job.data.to,
        subject: job.data.subject,
        html: job.data.html,
        template: job.data.template,
        metadata: job.data.metadata,
      });

      this.logger.log(`Email job ${job.id} completed`);
    } catch (error) {
      this.logger.error(
        `Email job ${job.id} failed: ${(error as Error).message}`,
      );
      throw error;
    }
  }
}
