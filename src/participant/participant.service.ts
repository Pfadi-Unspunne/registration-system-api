import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { ParticipantRepository } from './participant.repository';

@Injectable()
export class ParticipantService {
  constructor(private readonly participantRepository: ParticipantRepository) {}

  async insertParticipant(participant: Prisma.ParticipantUncheckedCreateInput) {
    return this.participantRepository.insertParticipant(participant);
  }
}
