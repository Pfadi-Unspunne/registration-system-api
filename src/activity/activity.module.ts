import { Module } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { ActivityController } from './activity.controller';
import { ActivityRepository } from './activity.repository';
import { MailService } from 'src/mail/mail.service';
import { RegistrationLinkModule } from 'src/registration_link/registration_link.module';

@Module({
  imports: [RegistrationLinkModule],
  controllers: [ActivityController],
  providers: [ActivityService, ActivityRepository, MailService],
})
export class ActivityModule { }
