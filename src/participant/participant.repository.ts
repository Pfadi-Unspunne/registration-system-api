import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ParticipantRepository {
  constructor(private readonly databaseService: DatabaseService) {}
  async getLevelByUuid(uuid: string){
    return this.databaseService.level.findUnique({where:{id: uuid}})
  }
  async insertParticipant(participant: Prisma.ParticipantUncheckedCreateInput) {
    return this.databaseService.participant.create({ data: participant });
  }
}
