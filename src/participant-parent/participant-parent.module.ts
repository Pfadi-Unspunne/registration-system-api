import { Module } from '@nestjs/common';
import { ParticipantParentController } from './participant-parent.controller';
import { ParticipantParentRepository } from './participant-parent.repository';
import { ParticipantParentService } from './participant-parent.service';

@Module({
  controllers: [ParticipantParentController],
  providers: [ParticipantParentService, ParticipantParentRepository],
})
export class ParticipantParentModule {}
