import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class RegistrationLinkRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async createRegistrationLink(parentId: string, activityId: string) {
    return this.databaseService.$transaction(async (transaction) => {
      await transaction.parent.findUniqueOrThrow({
        where: { id: parentId },
        select: {
          partisipantParents: {
            select: { participantId: true },
          },
        },
      });

      return transaction.registrationLink.create({
        data: {
          parentId,
          activityId,
        },
      });
    });
  }

  async findByUuid(id: string) {
    return this.databaseService.registrationLink.findUnique({
      where: { id },
    });
  }

  async findParentByUuid(uuid: string) {
    return this.databaseService.parent.findUnique({ where: { id: uuid } });
  }

  async findActivityByUuid(uuid: string) {
    return this.databaseService.activity.findUnique({ where: { id: uuid } });
  }

  async findPartisipandsByActivityAndParentUuid(
    activityId: string,
    parentId: string,
  ) {
    const activityParticipants =
      await this.databaseService.activity_Participant.findMany({
        where: {
          activityId,
          participand: {
            partisipantParents: {
              some: { parentId },
            },
          },
        },
        select: {
          registerd: true,
          participand: true,
        },
      });

    return activityParticipants.map(({ participand, registerd }) => ({
      ...participand,
      registered: registerd,
    }));
  }

  async findParticipandByUuid(uuid: string) {
    return this.databaseService.participant.findUnique({ where: { id: uuid } });
  }
  async registerParticipand(
    participandId: string,
    activityId: string,
    register: boolean,
  ) {
    return this.databaseService.activity_Participant.update({
      where: {
        activityId_participandId: {
          activityId,
          participandId,
        },
      },
      data: { registerd: register },
      select: {
        participandId: true,
        activityId: true,
        registerd: true,
      },
    });
  }

  findActivityParticipant(activityId: string, participandId: string) {
    return this.databaseService.activity_Participant.findUnique({
      where: {
        activityId_participandId: {
          activityId,
          participandId,
        },
      },
    });
  }
}
