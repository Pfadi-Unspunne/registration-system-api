import { Injectable } from '@nestjs/common';
import { ParticipantRepository } from './participant.repository';
import { CreateParticipantPayload } from './participant.payload';

@Injectable()
export class ParticipantService {
  constructor(private readonly participantRepository: ParticipantRepository) {}

  async insertParticipant(payload: CreateParticipantPayload) {
    return this.participantRepository.insertParticipant(payload);
  }
}
