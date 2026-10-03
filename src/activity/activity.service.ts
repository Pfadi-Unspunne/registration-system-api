import { Injectable } from '@nestjs/common';
import { ActivityRepository } from './activity.repository';
import type { Prisma } from '../../generated/prisma/client';

@Injectable()
export class ActivityService {
  constructor(private readonly activityRepository: ActivityRepository) { }
  async insertActivity(activity: Prisma.ActivityUncheckedCreateInput) {
    return this.activityRepository.insertActivity(activity);
  }
}
