import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class ParentRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listParents() {
    return this.databaseService.parent.findMany({
      include: { person: true },
    });
  }

  async findByUuid(id: string) {
    return this.databaseService.parent.findUnique({
      where: { id },
      include: { person: true },
    });
  }

  async findByParticipantIds(participantIds: string[]) {
    return this.databaseService.parent.findMany({
      where: {
        partisipantParents: {
          some: { participantId: { in: participantIds } },
        },
      },
      include: { person: true },
    });
  }

  async insertParent(parent: Prisma.ParentCreateInput) {
    return this.databaseService.parent.create({
      data: parent,
      include: { person: true },
    });
  }
}
