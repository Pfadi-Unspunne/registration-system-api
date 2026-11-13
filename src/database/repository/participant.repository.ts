import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class ParticipantRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listParticipants(filterId?: string) {
    return this.databaseService.participant.findMany({
      where: filterId
        ? {
            participantFilters: {
              some: { filterid: filterId },
            },
          }
        : undefined,
      include: { person: true },
    });
  }
  async findByUuid(id: string) {
    return this.databaseService.participant.findUnique({
      where: { id },
      include: { person: true },
    });
  }

  async findByLevelId(levelId: string) {
    return this.databaseService.participant.findMany({
      where: { LevelId: levelId },
      include: { person: true },
    });
  }
  async insertParticipant(participant: Prisma.ParticipantCreateInput) {
    return this.databaseService.participant.create({
      data: participant,
      include: { person: true },
    });
  }
  async updateParticipant(
    id: string,
    participant: Prisma.ParticipantUpdateInput,
  ) {
    return this.databaseService.participant.update({
      where: { id },
      data: { ...participant },
      include: { person: true },
    });
  }

  async updatePerson(personId: string, person: Prisma.PersonUpdateInput) {
    return this.databaseService.person.update({
      where: { id: personId },
      data: person,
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
