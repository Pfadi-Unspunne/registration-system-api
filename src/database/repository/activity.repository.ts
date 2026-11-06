import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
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

  async insertActivity(activity: Prisma.ActivityUncheckedCreateInput) {
    return this.databaseService.activity.create({
      data: activity,
    });
  }
}
