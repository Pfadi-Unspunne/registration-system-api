import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { AuthController } from './auth.controller';
import { LeaderController } from './leader.controller';
import { LevelController } from './level.controller';
import { ParentController } from './parent.controller';
import { ParticipantController } from './participant.controller';
import { RegistrationLinkController } from './registration_link.controller';
import { ServiceModule } from '../service/service.module';
import { FilterController } from './filter.controller';
import { UserController } from './user.controller';
import { RepositoryModule } from 'src/database/repository/repository.module';

@Module({
  imports: [ServiceModule, RepositoryModule],
  controllers: [
    ActivityController,
    AuthController,
    LeaderController,
    LevelController,
    ParentController,
    ParticipantController,
    RegistrationLinkController,
    FilterController,
    UserController,
  ],
})
export class ControllerModule {}
