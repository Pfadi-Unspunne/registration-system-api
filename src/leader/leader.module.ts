import { Module } from '@nestjs/common';
import { LeaderController } from './leader.controller';
import { LeaderRepository } from './leader.repository';
import { LeaderService } from './leader.service';

@Module({
  controllers: [LeaderController],
  providers: [LeaderService, LeaderRepository],
})
export class LeaderModule {}
