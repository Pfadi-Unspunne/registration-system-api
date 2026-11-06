import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { LeaderService } from './leader.service';
import { CreateLeaderPayload } from './leader.payload';
import { LeaderResponse } from './leader.response';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('leader')
@UseGuards(AuthGuard)
export class LeaderController {
  constructor(private readonly leaderService: LeaderService) { }

  @Post()
  async insertLeader(
    @Body() payload: CreateLeaderPayload,
  ): Promise<LeaderResponse> {
    return this.leaderService.insertLeader(payload);
  }
}
