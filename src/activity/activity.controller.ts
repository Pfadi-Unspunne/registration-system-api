import { Body, Controller, Post } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { CreateActivityPayload } from './activity.payload';
import { ActivityResponse } from './activity.response';

@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) { }

  @Post()
  createActivity(
    @Body() payload: CreateActivityPayload,
  ): Promise<ActivityResponse> {
    return this.activityService.createActivity(payload);
  }
}
