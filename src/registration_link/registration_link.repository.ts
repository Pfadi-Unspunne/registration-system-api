import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class RegistrationLinkRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async createRegistrationLink(parentId: string, activityId: string) {
    return this.databaseService.$transaction(async (transaction) => {
      const parent = await transaction.parent.findUniqueOrThrow({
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
          registrationLinkParticipands: {
            create: parent.partisipantParents.map(({ participantId }) => ({
              participandId: participantId,
            })),
          },
        },
        include: {
          registrationLinkParticipands: true,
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

  async findPartisipandsByRegistrationLinkUuid(id: string) {
    const registrationLinkParticipands =
      await this.databaseService.registrationLink_Participand.findMany({
        where: { registrationLinkId: id },
        select: {
          registered: true,
          participand: true,
        },
      });

    return registrationLinkParticipands.map(({ participand, registered }) => ({
      ...participand,
      registered,
    }));
  }

  async findParticipandByUuid(uuid: string) {
    return this.databaseService.participant.findUnique({ where: { id: uuid } });
  }
  async registerParticipand(
    participandId: string,
    registrationLinkId: string,
    register: boolean,
  ) {
    return this.databaseService.registrationLink_Participand.update({
      where: {
        registrationLinkId_participandId: {
          registrationLinkId,
          participandId,
        },
      },
      data: { registered: register },
      select: {
        participandId: true,
        registrationLinkId: true,
        registered: true,
      },
    });
  }
}
