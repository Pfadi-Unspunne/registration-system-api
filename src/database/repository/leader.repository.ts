import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database.service';

const withPersonAndUser = {
  person: { include: { user: true } },
} satisfies Prisma.LeaderInclude;

export type LeaderWithPersonAndUser = Prisma.LeaderGetPayload<{
  include: typeof withPersonAndUser;
}>;

@Injectable()
export class LeaderRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async list() {
    return this.databaseService.leader.findMany({
      where: { deletedAt: null },
      include: withPersonAndUser,
    });
  }
  async findByUuid(uuid: string) {
    return this.databaseService.leader.findUnique({
      where: { id: uuid, deletedAt: null },
      include: withPersonAndUser,
    });
  }

  async deleteLeader(id: string, personId: string) {
    await this.databaseService.$transaction([
      this.databaseService.user.deleteMany({ where: { personId } }),
      this.databaseService.leader.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
    ]);
  }
  async updateLeader(id: string, leader: Prisma.LeaderUpdateInput) {
    return this.databaseService.leader.update({
      where: { id },
      data: leader,
      include: withPersonAndUser,
    });
  }

  async insertLeader(leader: Prisma.LeaderCreateInput) {
    return this.databaseService.leader.create({
      data: leader,
      include: withPersonAndUser,
    });
  }
}
