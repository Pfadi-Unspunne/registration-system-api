import { Injectable } from '@nestjs/common';
import { ActivityRepository } from './activity.repository';
import { Activity } from '../../generated/prisma/browser';

@Injectable()
export class ActivityService {
  constructor(private readonly activityRepository: ActivityRepository) { }
  async insertActivity(activity: Activity): Promise<void> {
    await this.activityRepository.insertActivity(activity);
  }
}
