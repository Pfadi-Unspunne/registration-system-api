import { Injectable, NotFoundException } from '@nestjs/common';
import { ParticipantRepository } from './participant.repository';
import { CreateParticipantPayload } from './participant.payload';

@Injectable()
export class ParticipantService {
  constructor(private readonly participantRepository: ParticipantRepository) { }

  async listParticipants() {
    return this.participantRepository.listParticipants();
  }

  async insertParticipant(payload: CreateParticipantPayload) {
    const level = await this.participantRepository.getLevelByUuid(
      payload.LevelId,
    );
    if (level == null) {
      throw new NotFoundException(
        `Level with id "${payload.LevelId}" was not found`,
      );
    }
    return this.participantRepository.insertParticipant(payload);
  }
}
