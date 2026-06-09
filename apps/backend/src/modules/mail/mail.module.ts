import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { MailService } from './mail.service';
import { MailQueue, EmailJobProcessor } from './mail.queue';
import { MailEventListener } from './mail.event-listener';
import { MailController } from './controllers/mail.controller';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'emails',
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    }),
  ],
  controllers: [MailController],
  providers: [MailService, MailQueue, EmailJobProcessor, MailEventListener],
  exports: [MailService, MailQueue],
})
export class MailModule {}
