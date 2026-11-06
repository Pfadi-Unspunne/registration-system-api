import { Module } from '@nestjs/common';
import { ParticipantController } from 'src/api/controller/participant.controller';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { ParticipantService } from 'src/api/participant.service';
import { ParentModule } from 'src/api/parent.module';
import { LevelModule } from 'src/api/level.module';

@Module({
  controllers: [ParticipantController],
  imports: [ParentModule, LevelModule],
  providers: [ParticipantService, ParticipantRepository],
  exports: [ParticipantRepository],
})
export class ParticipantModule {}
