import { Body, Controller, Get, Post } from '@nestjs/common';
import { ParticipantService } from './participant.service';
import { CreateParticipantPayload } from './participant.payload';
import { ParticipantResponse } from './participant.response';

@Controller('participant')
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) { }

  @Get()
  async listParticipadts(): Promise<ParticipantResponse[]> {
    return this.participantService.listParticipants();
  }
  @Post()
  async insertParticipant(
    @Body() payload: CreateParticipantPayload,
  ): Promise<ParticipantResponse> {
    return this.participantService.insertParticipant(payload);
  }
}
