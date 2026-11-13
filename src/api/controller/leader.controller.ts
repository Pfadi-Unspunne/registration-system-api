import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { LeaderService } from 'src/api/service/leader.service';
import { CreateLeaderPayload } from 'src/api/payload/leader.payload';
import { LeaderResponse } from 'src/api/response/leader.response';
import { AuthGuard } from 'src/api/auth.guard';

@Controller('leader')
@UseGuards(AuthGuard)
export class LeaderController {
  constructor(private readonly leaderService: LeaderService) {}

  @Post()
  async insertLeader(
    @Body() payload: CreateLeaderPayload,
  ): Promise<LeaderResponse> {
    return this.leaderService.insertLeader(payload);
  }
}
