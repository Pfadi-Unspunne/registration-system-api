import { Get, Body, Controller, Post, Param } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { CreateActivityPayload } from './activity.payload';
import { ActivityResponse } from './activity.response';
import { ParticipantResponse } from 'src/participant/participant.response';

@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) { }

  @Get()
  listActivities() {
    return this.activityService.listActiveActivities();
  }

  @Get('/:id/participands')
  listParticipands(
    @Param() payload: { id: string },
  ): Promise<ParticipantResponse[]> {
    return this.activityService.listActivityParticipands(payload.id);
  }

  @Post()
  createActivity(
    @Body() payload: CreateActivityPayload,
  ): Promise<ActivityResponse> {
    return this.activityService.createActivity(payload);
  }
}
