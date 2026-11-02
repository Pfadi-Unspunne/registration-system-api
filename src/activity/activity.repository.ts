import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ActivityRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async listActivActivities() {
    return this.databaseService.activity.findMany({
      where: { endDate: { gt: new Date() } },
    });
  }
  async insertActivity(activity: Prisma.ActivityUncheckedCreateInput) {
    return this.databaseService.activity.create({
      data: activity,
    });
  }

  findLevelById(levelId: string) {
    return this.databaseService.level.findUnique({
      where: { id: levelId },
      select: { id: true },
    });
  }

  findLeaderById(leaderId: string) {
    return this.databaseService.leader.findUnique({
      where: { id: leaderId },
      select: { id: true, LevelId: true },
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

  createParticipandActivity(participandId: string, activityId: string) {
    return this.databaseService.activity_Participant.create({
      data: { participandId, activityId },
    });
  }

  async createRegistrationLink(
    participandIds: string[],
    activityId: string,
    parentId: string,
  ) {
    const createdRegistrationLink =
      await this.databaseService.registrationLink.create({
        data: { activityId: activityId, parentId: parentId },
      });

    for (let i = 0; i < participandIds.length; i++) {
      await this.databaseService.registrationLink_Participand.create({
        data: {
          participandId: participandIds[i],
          registrationLinkId: createdRegistrationLink.id,
        },
      });
    }

    return createdRegistrationLink;
  }
}
