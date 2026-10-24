import { Body, Controller, Post } from '@nestjs/common';
import { LevelService } from './level.service';
import { CreateLevelPayload } from './level.payload';
import { LevelResponse } from './level.response';

@Controller('level')
export class LevelController {
  constructor(private readonly levelService: LevelService) {}

  @Post()
  async insertLevel(
    @Body() payload: CreateLevelPayload,
  ): Promise<LevelResponse> {
    return this.levelService.insertLevel(payload);
  }
}
