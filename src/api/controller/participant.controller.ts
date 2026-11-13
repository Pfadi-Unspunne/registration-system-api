import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ParticipantService } from 'src/api/service/participant.service';
import {
  CreateParticipantPayload,
  UpateParticpantPayload,
} from 'src/api/payload/participant.payload';
import { ParticipantResponse } from 'src/api/response/participant.response';
import { AuthGuard } from 'src/api/auth.guard';

@Controller('participant')
@UseGuards(AuthGuard)
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) {}

  @Get()
  async listParticipadts(
    @Query('filter') filterId?: string,
  ): Promise<ParticipantResponse[]> {
    return this.participantService.listParticipants(filterId);
  }

  @Post()
  async insertParticipant(
    @Body() payload: CreateParticipantPayload,
  ): Promise<ParticipantResponse> {
    return this.participantService.insertParticipant(payload);
  }

  @Patch('/:id')
  async patchParticipant(
    @Param() params: { id: string },
    @Body() payload: UpateParticpantPayload,
  ) {
    return this.participantService.updateParticipant(params.id, payload);
  }
}
