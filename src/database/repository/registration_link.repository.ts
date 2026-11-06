import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database.service';

@Injectable()
export class RegistrationLinkRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async createRegistrationLink(parentId: string, activityId: string) {
    return this.databaseService.registrationLink.create({
      data: {
        parentId,
        activityId,
      },
    });
  }

  async findByUuid(id: string) {
    return this.databaseService.registrationLink.findUnique({
      where: { id },
    });
  }
}
