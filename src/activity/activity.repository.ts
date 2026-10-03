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
}
