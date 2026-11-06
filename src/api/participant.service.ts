import { Injectable, NotFoundException } from '@nestjs/common';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { LevelRepository } from 'src/database/repository/level.repository';
import { CreateParticipantPayload } from 'src/api/payload/participant.payload';

@Injectable()
export class ParticipantService {
  constructor(
    private readonly participantRepository: ParticipantRepository,
    private readonly parentRepository: ParentRepository,
    private readonly levelRepository: LevelRepository,
  ) {}

  async listParticipants() {
    return this.participantRepository.listParticipants();
  }

  async insertParticipant(payload: CreateParticipantPayload) {
    const level = await this.levelRepository.findByUuid(payload.LevelId);
    if (level == null) {
      throw new NotFoundException(
        `Level with id "${payload.LevelId}" was not found`,
      );
    }

    for (let i = 0; i < payload.parentIds.length; i++) {
      const parent = await this.parentRepository.findByUuid(
        payload.parentIds[i],
      );

      if (parent == null) {
        throw new NotFoundException(
          `parent with id: ${payload.parentIds[i]} not found`,
        );
      }
    }

    return this.participantRepository.insertParticipant({
      name: payload.name,
      lastName: payload.lastName,
      scoutsName: payload.scoutsName,
      email: payload.email,
      level: {
        connect: { id: payload.LevelId },
      },
      partisipantParents: {
        create: payload.parentIds.map((parentId) => ({
          parent: {
            connect: { id: parentId },
          },
        })),
      },
    });
  }
}
