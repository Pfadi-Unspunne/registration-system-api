import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ParticipantRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findParentByUuid(id: string) {
    return this.databaseService.parent.findUnique({ where: { id } });
  }
  async listParticipants() {
    return this.databaseService.participant.findMany();
  }
  async getLevelByUuid(uuid: string) {
    return this.databaseService.level.findUnique({ where: { id: uuid } });
  }
  async insertParticipant(participant: Prisma.ParticipantCreateInput) {
    return this.databaseService.participant.create({ data: participant });
  }
}
