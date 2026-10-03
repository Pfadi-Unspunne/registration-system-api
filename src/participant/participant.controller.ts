import { Body, Controller, Post } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { ParticipantService } from './participant.service';

@Controller('participant')
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) {}

  @Post()
  async insertParticipant(@Body() participant: Prisma.ParticipantUncheckedCreateInput) {
    return this.participantService.insertParticipant(participant);
  }
}
