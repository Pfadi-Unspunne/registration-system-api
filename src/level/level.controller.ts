import { Body, Controller, Post } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { LevelService } from './level.service';

@Controller('level')
export class LevelController {
  constructor(private readonly levelService: LevelService) {}

  @Post()
  async insertLevel(@Body() level: Prisma.LevelUncheckedCreateInput) {
    return this.levelService.insertLevel(level);
  }
}
