import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class LeaderRepository {
  constructor(private readonly databaseService: DatabaseService) {}
  async findByUuid(uuid: string) {
    return this.databaseService.leader.findUnique({
      where: { id: uuid },
      include: { person: true },
    });
  }
  async insertLeader(leader: Prisma.LeaderCreateInput) {
    return this.databaseService.leader.create({
      data: leader,
      include: { person: true },
    });
  }
}
