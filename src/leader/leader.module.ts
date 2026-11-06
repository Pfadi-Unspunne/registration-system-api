import { forwardRef, Module } from '@nestjs/common';
import { LeaderController } from './leader.controller';
import { LeaderRepository } from './leader.repository';
import { LeaderService } from './leader.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [LeaderController],
  imports: [forwardRef(() => AuthModule)],
  providers: [LeaderService, LeaderRepository],
  exports: [LeaderRepository],
})
export class LeaderModule {}
