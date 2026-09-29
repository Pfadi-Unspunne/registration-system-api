import { Controller, Post, Body } from '@nestjs/common';
import { ActivityService } from './activity.service';
import type { Activity } from '../../generated/prisma/browser';

@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) { }

  @Post()
  async insertActivity(@Body() activity: Activity): Promise<void> {
    await this.activityService.insertActivity(activity);
  }
}
