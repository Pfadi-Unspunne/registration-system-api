import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class RegistrationLinkRepository {
  constructor(private readonly databaseService: DatabaseService) { }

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

  async findParentByUuid(uuid: string){
    return this.databaseService.parent.findUnique({where: {id: uuid}})
  }

  async findActivityByUuid(uuid: string){
    return this.databaseService.activity.findUnique({where: {id: uuid}})
  }

  async findPartisipandsByUuid(id: string) {
    const registrationLinkParticipands =
      await this.databaseService.registrationLink_Participand.findMany({
        where: { registrationLinkId: id },
        select: { participand: true },
      });

    return registrationLinkParticipands.map(
      ({ participand }) => participand,
    );
  }
}
