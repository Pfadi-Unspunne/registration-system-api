import { Body, Controller, Get, Post } from '@nestjs/common';
import { LevelService } from './level.service';
import { CreateLevelPayload } from './level.payload';
import { LevelResponse } from './level.response';

@Controller('level')
export class LevelController {
  constructor(private readonly levelService: LevelService) { }

  @Get()
  async listLevels(): Promise<LevelResponse[]> {
    return this.levelService.listLevels();
  }
  @Post()
  async insertLevel(
    @Body() payload: CreateLevelPayload,
  ): Promise<LevelResponse> {
    return this.levelService.insertLevel(payload);
  }
}
