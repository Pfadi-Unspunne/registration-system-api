import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ActivityRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async insertActivity(activity: Prisma.ActivityUncheckedCreateInput) {
    return this.databaseService.activity.create({
      data: activity,
    });
  }

  getLevelParticipands(levelId: string) {
    return this.databaseService.participant.findMany({
      where: { LevelId: levelId },
    });
  }

  async getParticipantParent(participantId: string) {
    const parents = await this.databaseService.partisipant_Parent.findMany({
      where: { participantId },
      select: { parentId: true },
    });

    const parentIds = parents.map((p) => p.parentId);

    const parent = await this.databaseService.parent.findMany({
      where: { id: { in: parentIds } },
    });

    return parent;
  }
}
