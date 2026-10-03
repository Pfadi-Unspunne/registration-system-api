import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ParticipantParentRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertParticipantParent(
    participantParent: Prisma.Partisipant_ParentUncheckedCreateInput,
  ) {
    return this.databaseService.partisipant_Parent.create({
      data: participantParent,
    });
  }
}
