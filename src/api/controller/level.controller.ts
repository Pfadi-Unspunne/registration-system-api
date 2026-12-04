import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { LevelService } from 'src/api/service/level.service';
import { CreateLevelPayload } from 'src/api/payload/level.payload';
import { LevelResponse } from 'src/api/response/level.response';
import { AuthGuard } from '../guard/auth.guard';
import { AdminGuard } from '../guard/admin.guard';

@Controller('level')
@UseGuards(AuthGuard)
export class LevelController {
  constructor(private readonly levelService: LevelService) { }

  @Get()
  async listLevels(): Promise<LevelResponse[]> {
    return this.levelService.listLevels();
  }

  @UseGuards(AdminGuard)
  @Post()
  async insertLevel(
    @Body() payload: CreateLevelPayload,
  ): Promise<LevelResponse> {
    return this.levelService.insertLevel(payload);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  async updateLevel(
    @Param('id') id: string,
    @Body() payload: CreateLevelPayload,
  ): Promise<LevelResponse> {
    return this.levelService.updateLevel(id, payload);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteLevel(@Param('id') id: string): Promise<void> {
    return this.levelService.deleteLevel(id);
  }
}
