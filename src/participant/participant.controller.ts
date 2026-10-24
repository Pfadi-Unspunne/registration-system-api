import { Body, Controller, Post } from '@nestjs/common';
import { ParticipantService } from './participant.service';
import { CreateParticipantPayload } from './participant.payload';
import { ParticipantResponse } from './participant.response';

@Controller('participant')
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) {}

  @Post()
  async insertParticipant(
    @Body() payload: CreateParticipantPayload,
  ): Promise<ParticipantResponse> {
    return this.participantService.insertParticipant(payload);
  }
}
