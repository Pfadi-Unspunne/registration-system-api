import { Module } from '@nestjs/common';
import { LevelController } from 'src/api/controller/level.controller';
import { LevelRepository } from 'src/database/repository/level.repository';
import { LevelService } from 'src/api/level.service';

@Module({
  controllers: [LevelController],
  providers: [LevelService, LevelRepository],
  exports: [LevelRepository],
})
export class LevelModule {}
