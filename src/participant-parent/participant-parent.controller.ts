import { Body, Controller, Post } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { ParticipantParentService } from './participant-parent.service';

@Controller('participant-parent')
export class ParticipantParentController {
  constructor(
    private readonly participantParentService: ParticipantParentService,
  ) {}

  @Post()
  async insertParticipantParent(
    @Body() participantParent: Prisma.Partisipant_ParentUncheckedCreateInput,
  ) {
    return this.participantParentService.insertParticipantParent(
      participantParent,
    );
  }
}
