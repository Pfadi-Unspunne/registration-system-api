import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class ParticipantRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async listParticipants() {
    return this.databaseService.participant.findMany();
  }
  async findByUuid(id: string) {
    return this.databaseService.participant.findUnique({ where: { id } });
  }

  async findByLevelId(levelId: string) {
    return this.databaseService.participant.findMany({
      where: { LevelId: levelId },
    });
  }
  async insertParticipant(participant: Prisma.ParticipantCreateInput) {
    return this.databaseService.participant.create({ data: participant });
  }
  async updateParticipant(
    id: string,
    participant: Prisma.ParticipantUpdateInput,
  ) {
    return this.databaseService.participant.update({
      where: { id },
      data: { ...participant },
    });
  }

  async insertParticipantParent(participantId: string, parentId: string) {
    return this.databaseService.partisipantParent.create({
      data: {
        participantId,
        parentId,
      },
    });
  }
}
