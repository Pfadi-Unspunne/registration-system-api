import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { LeaderRepository } from './leader.repository';

@Injectable()
export class LeaderService {
  constructor(private readonly leaderRepository: LeaderRepository) {}

  async insertLeader(leader: Prisma.LeaderUncheckedCreateInput) {
    return this.leaderRepository.insertLeader(leader);
  }
}
