import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class LeaderRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertLeader(leader: Prisma.LeaderUncheckedCreateInput) {
    return this.databaseService.leader.create({ data: leader });
  }
}
