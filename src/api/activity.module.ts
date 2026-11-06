import { forwardRef, Module } from '@nestjs/common';
import { ActivityService } from 'src/api/activity.service';
import { ActivityController } from 'src/api/controller/activity.controller';
import { ActivityRepository } from 'src/database/repository/activity.repository';
import { ActivityParticipantRepository } from 'src/database/repository/activity_participant.repository';
import { MailService } from 'src/utils/mail/mail.service';
import { RegistrationLinkModule } from 'src/api/registration_link.module';
import { LevelModule } from 'src/api/level.module';
import { LeaderModule } from 'src/api/leader.module';
import { ParentModule } from 'src/api/parent.module';
import { ParticipantModule } from 'src/api/participant.module';

@Module({
  imports: [
    forwardRef(() => RegistrationLinkModule),
    LevelModule,
    LeaderModule,
    ParentModule,
    ParticipantModule,
  ],
  controllers: [ActivityController],
  providers: [
    ActivityService,
    ActivityRepository,
    ActivityParticipantRepository,
    MailService,
  ],
  exports: [ActivityRepository, ActivityParticipantRepository],
})
export class ActivityModule {}
