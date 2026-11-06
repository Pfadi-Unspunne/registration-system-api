import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class ParentRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listParents() {
    return this.databaseService.parent.findMany();
  }

  async findByUuid(id: string) {
    return this.databaseService.parent.findUnique({ where: { id } });
  }

  async findByParticipantIds(participantIds: string[]) {
    return this.databaseService.parent.findMany({
      where: {
        partisipantParents: {
          some: { participantId: { in: participantIds } },
        },
      },
    });
  }

  async insertParent(parent: Prisma.ParentUncheckedCreateInput) {
    return this.databaseService.parent.create({ data: parent });
  }
}
