import { Module } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { ActivityController } from './activity.controller';
import { ActivityRepository } from './activity.repository';
import { MailService } from 'src/mail/mail.service';

@Module({
  controllers: [ActivityController],
  providers: [ActivityService, ActivityRepository, MailService],
})
export class ActivityModule {}
