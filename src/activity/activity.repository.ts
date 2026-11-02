import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';
import { Participant } from 'generated/prisma/browser';

@Injectable()
export class ActivityRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async listActivActivities() {
    return this.databaseService.activity.findMany({
      where: { endDate: { gt: new Date() } },
    });
  }

  async findByUuid(id: string) {
    return this.databaseService.activity.findUnique({ where: { id } });
  }

  async findActivityParticipands(activityId: string): Promise<Participant[]> {
    const unformatedParticipand =
      await this.databaseService.activity_Participant.findMany({
        where: {
          activityId,
        },
        select: {
          participand: true,
        },
      });

    return unformatedParticipand.map((participant) => {
      return {
        id: participant.participand.id,
        createdAt: participant.participand.createdAt,
        updatedAt: participant.participand.updatedAt,
        name: participant.participand.name,
        LevelId: participant.participand.LevelId,
        lastName: participant.participand.lastName,
        scoutsName: participant.participand.scoutsName,
        email: participant.participand.email,
      };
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

  async createRegistrationLink(activityId: string, parentId: string) {
    return this.databaseService.registrationLink.create({
      data: { activityId, parentId },
    });
  }
}
