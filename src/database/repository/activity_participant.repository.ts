import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database.service';

@Injectable()
export class ActivityParticipantRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findByActivityId(activityId: string, parentId?: string) {
    return this.databaseService.activity_Participant.findMany({
      where: {
        activityId,
        participand: parentId
          ? {
              partisipantParents: {
                some: { parentId },
              },
            }
          : undefined,
      },
      select: {
        registerd: true,
        comment: true,
        participand: {
          include: {
            person: true,
          },
        },
      },
    });
  }

  async findByActivityAndParticipant(
    activityId: string,
    participandId: string,
  ) {
    return this.databaseService.activity_Participant.findUnique({
      where: {
        activityId_participandId: {
          activityId,
          participandId,
        },
      },
    });
  }

  async create(activityId: string, participandId: string) {
    return this.databaseService.activity_Participant.create({
      data: { activityId, participandId },
    });
  }

  async updateRegistration(
    activityId: string,
    participandId: string,
    register: boolean,
    comment: string,
  ) {
    return this.databaseService.activity_Participant.update({
      where: {
        activityId_participandId: {
          activityId,
          participandId,
        },
      },
      data: { registerd: register, comment: comment },
    });
  }
}
