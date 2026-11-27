import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { LeaderService } from 'src/api/service/leader.service';
import {
  CreateLeaderPayload,
  UpdateLeaderPayload,
} from 'src/api/payload/leader.payload';
import { LeaderResponse } from 'src/api/response/leader.response';
import { AuthGuard } from '../guard/auth.guard';
import { AdminGuard } from '../guard/admin.guard';

@Controller('leader')
@UseGuards(AuthGuard, AdminGuard)
export class LeaderController {
  constructor(private readonly leaderService: LeaderService) { }

  @Get()
  async listLeaders(): Promise<LeaderResponse[]> {
    return this.leaderService.listLeader();
  }
  @Post()
  async insertLeader(
    @Body() payload: CreateLeaderPayload,
  ): Promise<LeaderResponse> {
    return this.leaderService.insertLeader(payload);
  }

  @Patch(':id')
  async updateLeader(
    @Param('id') id: string,
    @Body() payload: UpdateLeaderPayload,
  ): Promise<LeaderResponse> {
    return this.leaderService.updateLeader(id, payload);
  }
}
