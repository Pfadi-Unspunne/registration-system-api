import { Controller, Post, Body } from '@nestjs/common';
import { ActivityService } from './activity.service';
import type { Prisma } from '../../generated/prisma/client';

@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) { }

  @Post()
  async insertActivity(@Body() activity: Prisma.ActivityUncheckedCreateInput) {
    return this.activityService.insertActivity(activity);
  }
}
