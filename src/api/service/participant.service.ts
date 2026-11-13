import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { LevelRepository } from 'src/database/repository/level.repository';
import {
  CreateParticipantPayload,
  UpateParticpantPayload,
} from 'src/api/payload/participant.payload';

@Injectable()
export class ParticipantService {
  constructor(
    private readonly participantRepository: ParticipantRepository,
    private readonly parentRepository: ParentRepository,
    private readonly levelRepository: LevelRepository,
  ) { }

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

  async updateParticipant(id: string, payload: UpateParticpantPayload) {
    const foundParticipant = await this.participantRepository.findByUuid(id);
    if (foundParticipant == null) {
      throw new NotFoundException(`No participant with id: ${id} found`);
    }

    const updateData: Prisma.ParticipantUpdateInput = {};

    if (payload.name != null) updateData.name = payload.name;
    if (payload.lastName != null) updateData.lastName = payload.lastName;
    if (payload.scoutsName != null) updateData.scoutsName = payload.scoutsName;
    if (payload.email != null) updateData.email = payload.email;
    if (payload.LevelId != null) {
      updateData.level = { connect: { id: payload.LevelId } };
    }

    if (payload.parentIds) {
      for (let i = 0; i < payload.parentIds?.length; i++) {
        await this.participantRepository.insertParticipantParent(
          id,
          payload.parentIds[i],
        );
      }
    }

    return this.participantRepository.updateParticipant(id, updateData);
  }
}
