import {
  Get,
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ActivityService } from 'src/api/service/activity.service';
import {
  CreateActivityPayload,
  UpdateActivityPayload,
} from 'src/api/payload/activity.payload';
import { ActivityResponse } from 'src/api/response/activity.response';
import { ParticipantResponse } from 'src/api/response/participant.response';
import { AuthGuard } from '../guard/auth.guard';
import { AdminGuard } from '../guard/admin.guard';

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

  @UseGuards(AdminGuard)
  @Patch(':id')
  updateActivity(
    @Param('id') id: string,
    @Body() payload: UpdateActivityPayload,
  ): Promise<ActivityResponse> {
    return this.activityService.updateActivity(id, payload);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteActivity(@Param('id') id: string): Promise<void> {
    return this.activityService.deleteActivity(id);
  }
}
