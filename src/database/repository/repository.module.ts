import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { ActivityParticipantRepository } from 'src/database/repository/activity_participant.repository';
import { ActivityRepository } from 'src/database/repository/activity.repository';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import { LevelRepository } from 'src/database/repository/level.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { RegistrationLinkRepository } from 'src/database/repository/registration_link.repository';
import { UserRepository } from 'src/database/repository/user.repository';
import { FilterRepository } from './filter.repository';

const repositories = [
  ActivityParticipantRepository,
  ActivityRepository,
  LeaderRepository,
  LevelRepository,
  ParentRepository,
  ParticipantRepository,
  RegistrationLinkRepository,
  UserRepository,
  FilterRepository,
];

@Module({
  imports: [DatabaseModule],
  providers: repositories,
  exports: repositories,
})
export class RepositoryModule { }
