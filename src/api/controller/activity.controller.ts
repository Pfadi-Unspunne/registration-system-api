import { Get, Body, Controller, Post, Param, UseGuards } from '@nestjs/common';
import { ActivityService } from 'src/api/service/activity.service';
import { CreateActivityPayload } from 'src/api/payload/activity.payload';
import { ActivityResponse } from 'src/api/response/activity.response';
import { ParticipantResponse } from 'src/api/response/participant.response';
import { AuthGuard } from '../guard/auth.guard';

@Controller('activity')
@UseGuards(AuthGuard)
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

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
