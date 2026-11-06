import { forwardRef, Module } from '@nestjs/common';
import { LeaderController } from 'src/api/controller/leader.controller';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import { LeaderService } from 'src/api/leader.service';
import { AuthModule } from 'src/api/auth.module';
import { LevelModule } from 'src/api/level.module';

@Module({
  controllers: [LeaderController],
  imports: [forwardRef(() => AuthModule), LevelModule],
  providers: [LeaderService, LeaderRepository],
  exports: [LeaderRepository],
})
export class LeaderModule {}
