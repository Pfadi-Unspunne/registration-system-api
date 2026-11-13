import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { LevelService } from 'src/api/service/level.service';
import { CreateLevelPayload } from 'src/api/payload/level.payload';
import { LevelResponse } from 'src/api/response/level.response';
import { AuthGuard } from 'src/api/auth.guard';

@Controller('level')
@UseGuards(AuthGuard)
export class LevelController {
  constructor(private readonly levelService: LevelService) {}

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

  @Patch(':id')
  async updateLevel(
    @Param('id') id: string,
    @Body() payload: CreateLevelPayload,
  ): Promise<LevelResponse> {
    return this.levelService.updateLevel(id, payload);
  }
}
