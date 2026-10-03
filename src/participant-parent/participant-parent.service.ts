import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { ParticipantParentRepository } from './participant-parent.repository';

@Injectable()
export class ParticipantParentService {
  constructor(
    private readonly participantParentRepository: ParticipantParentRepository,
  ) {}

  async insertParticipantParent(
    participantParent: Prisma.Partisipant_ParentUncheckedCreateInput,
  ) {
    return this.participantParentRepository.insertParticipantParent(
      participantParent,
    );
  }
}
