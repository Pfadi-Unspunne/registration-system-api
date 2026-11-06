import { forwardRef, Module } from '@nestjs/common';
import { RegistrationLinkService } from 'src/api/registration_link.service';
import { RegistrationLinkController } from 'src/api/controller/registration_link.controller';
import { RegistrationLinkRepository } from 'src/database/repository/registration_link.repository';
import { ActivityModule } from 'src/api/activity.module';
import { ParentModule } from 'src/api/parent.module';
import { ParticipantModule } from 'src/api/participant.module';

@Module({
  imports: [forwardRef(() => ActivityModule), ParentModule, ParticipantModule],
  controllers: [RegistrationLinkController],
  providers: [RegistrationLinkService, RegistrationLinkRepository],
  exports: [RegistrationLinkService],
})
export class RegistrationLinkModule {}
