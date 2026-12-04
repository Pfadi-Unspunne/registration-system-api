import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class ActivityRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listActivActivities() {
    return this.databaseService.activity.findMany({
      where: { endDate: { gt: new Date() } },
    });
  }

  async findByUuid(id: string) {
    return this.databaseService.activity.findUnique({ where: { id } });
  }

  async insertActivity(activity: Prisma.ActivityCreateInput) {
    return this.databaseService.activity.create({
      data: activity,
    });
  }

  async updateActivity(id: string, activity: Prisma.ActivityUpdateInput) {
    return this.databaseService.activity.update({
      where: { id },
      data: activity,
    });
  }

  /** Deletes the activity with its registration links and participant entries. */
  async deleteActivity(id: string) {
    await this.databaseService.$transaction([
      this.databaseService.registrationLink.deleteMany({
        where: { activityId: id },
      }),
      this.databaseService.activity_Participant.deleteMany({
        where: { activityId: id },
      }),
      this.databaseService.activity.delete({ where: { id } }),
    ]);
  }
}
