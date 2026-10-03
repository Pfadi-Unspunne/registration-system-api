import { Body, Controller, Post } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { LeaderService } from './leader.service';

@Controller('leader')
export class LeaderController {
  constructor(private readonly leaderService: LeaderService) {}

  @Post()
  async insertLeader(@Body() leader: Prisma.LeaderUncheckedCreateInput) {
    return this.leaderService.insertLeader(leader);
  }
}
