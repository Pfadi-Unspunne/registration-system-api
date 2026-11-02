import { Get, Body, Controller, Post } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { CreateActivityPayload } from './activity.payload';
import { ActivityResponse } from './activity.response';

@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) { }

  @Get()
  listActivities() {
    return this.activityService.listActiveActivities();
  }

  @Post()
  createActivity(
    @Body() payload: CreateActivityPayload,
  ): Promise<ActivityResponse> {
    return this.activityService.createActivity(payload);
  }
}
