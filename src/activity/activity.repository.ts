import { Injectable } from '@nestjs/common';
import type { Activity } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ActivityRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async insertActivity(activity: Activity): Promise<void> {
    await this.databaseService.activity.create({
      data: activity,
    });
  }
}
