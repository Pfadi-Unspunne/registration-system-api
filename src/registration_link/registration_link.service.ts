import { Injectable, NotFoundException } from '@nestjs/common';
import { RegistrationLinkRepository } from './registration_link.repository';
import { RegistrationLinkResponse } from './registration_link.response';

@Injectable()
export class RegistrationLinkService {
  constructor(
    private readonly registrationLinkRepository: RegistrationLinkRepository,
  ) {}

  async createRegistrationLink(parentId: string, activityId: string) {
    const parent =
      await this.registrationLinkRepository.findParentByUuid(parentId);
    const activity =
      await this.registrationLinkRepository.findActivityByUuid(activityId);

    if (parent == null) {
      throw new NotFoundException(`Parent with id "${parentId}" was not found`);
    }

    if (activity == null) {
      throw new NotFoundException(
        `Activity with id "${activityId}" was not found`,
      );
    }

    return this.registrationLinkRepository.createRegistrationLink(
      parentId,
      activityId,
    );
  }

  async getRegistrationLinkData(id: string): Promise<RegistrationLinkResponse> {
    const registrationLink =
      await this.registrationLinkRepository.findByUuid(id);
    if (!registrationLink) {
      throw new NotFoundException('Registration link not found');
    }

    const activity = await this.registrationLinkRepository.findActivityByUuid(
      registrationLink.activityId,
    );

    const parent = await this.registrationLinkRepository.findParentByUuid(
      registrationLink.parentId,
    );

    const participands =
      await this.registrationLinkRepository.findPartisipandsByActivityAndParentUuid(
        registrationLink.activityId,
        registrationLink.parentId,
      );

    if (parent == null || activity == null) {
      throw new NotFoundException(
        'No parent or activity found for this registration',
      );
    }
    return {
      id: registrationLink.id,
      createdAt: registrationLink.createdAt,
      updatedAt: registrationLink.updatedAt,
      participands: participands,
      activity: activity,
      parent: parent,
    };
  }

  async registerParticipand(
    participandId: string,
    activityId: string,
    register: boolean,
  ) {
    const participand =
      await this.registrationLinkRepository.findParticipandByUuid(
        participandId,
      );

    if (participand == null) {
      throw new NotFoundException(
        `No Participand with id ${participandId} found`,
      );
    }

    const activity =
      await this.registrationLinkRepository.findActivityByUuid(activityId);

    if (activity == null) {
      throw new NotFoundException(
        `No Activity with id ${activityId} found`,
      );
    }

    const activityParticipant =
      await this.registrationLinkRepository.findActivityParticipant(
        activityId,
        participandId,
      );

    if (activityParticipant == null) {
      throw new NotFoundException(
        `Participand ${participandId} is not registered for activity ${activityId}`,
      );
    }

    return this.registrationLinkRepository.registerParticipand(
      participandId,
      activityId,
      register,
    );
  }
}
