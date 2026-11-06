import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ParticipantService } from 'src/api/participant.service';
import { CreateParticipantPayload } from 'src/api/payload/participant.payload';
import { ParticipantResponse } from 'src/api/response/participant.response';
import { AuthGuard } from 'src/api/auth.guard';

@Controller('participant')
@UseGuards(AuthGuard)
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) {}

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
