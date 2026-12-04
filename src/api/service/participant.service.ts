import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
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
  ) {}

  async listParticipants(filterId?: string) {
    const participants =
      await this.participantRepository.listParticipants(filterId);
    return participants.map(({ person, ...participant }) => ({
      ...participant,
      name: person.name,
      lastName: person.lastName,
      email: person.email,
    }));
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

    const participant = await this.participantRepository.insertParticipant({
      scoutsName: payload.scoutsName,
      person: {
        create: {
          name: payload.name,
          lastName: payload.lastName,
          email: payload.email,
        },
      },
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
    const { person, ...participantData } = participant;
    return {
      ...participantData,
      name: person.name,
      lastName: person.lastName,
      email: person.email,
    };
  }

  async deleteParticipant(id: string): Promise<void> {
    const participant = await this.participantRepository.findByUuid(id);
    if (participant == null) {
      throw new NotFoundException(`No participant with id: ${id} found`);
    }

    await this.participantRepository.deleteParticipant(
      id,
      participant.personId,
    );
  }

  async updateParticipant(id: string, payload: UpateParticpantPayload) {
    const foundParticipant = await this.participantRepository.findByUuid(id);
    if (foundParticipant == null) {
      throw new NotFoundException(`No participant with id: ${id} found`);
    }

    const updateData: Prisma.ParticipantUpdateInput = {};
    const personData: Prisma.PersonUpdateInput = {};

    if (payload.name != null) personData.name = payload.name;
    if (payload.lastName != null) personData.lastName = payload.lastName;
    if (payload.scoutsName != null) updateData.scoutsName = payload.scoutsName;
    if (payload.email != null) personData.email = payload.email;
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

    if (Object.keys(personData).length > 0) {
      await this.participantRepository.updatePerson(
        foundParticipant.personId,
        personData,
      );
    }

    const participant = await this.participantRepository.updateParticipant(
      id,
      updateData,
    );
    const { person, ...participantData } = participant;
    return {
      ...participantData,
      name: person.name,
      lastName: person.lastName,
      email: person.email,
    };
  }
}
