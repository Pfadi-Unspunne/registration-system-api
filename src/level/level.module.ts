import { Module } from '@nestjs/common';
import { LevelController } from './level.controller';
import { LevelRepository } from './level.repository';
import { LevelService } from './level.service';

@Module({
  controllers: [LevelController],
  providers: [LevelService, LevelRepository],
})
export class LevelModule {}
