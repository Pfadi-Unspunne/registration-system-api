import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LevelService } from './level.service';
import { CreateLevelPayload } from './level.payload';
import { LevelResponse } from './level.response';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('level')
@UseGuards(AuthGuard)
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
