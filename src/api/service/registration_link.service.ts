import { Injectable, NotFoundException } from '@nestjs/common';
import { RegistrationLinkRepository } from 'src/database/repository/registration_link.repository';
import { ActivityRepository } from 'src/database/repository/activity.repository';
import { ActivityParticipantRepository } from 'src/database/repository/activity_participant.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { RegistrationLinkResponse } from 'src/api/response/registration_link.response';

@Injectable()
export class RegistrationLinkService {
  constructor(
    private readonly registrationLinkRepository: RegistrationLinkRepository,
    private readonly activityRepository: ActivityRepository,
    private readonly activityParticipantRepository: ActivityParticipantRepository,
    private readonly parentRepository: ParentRepository,
    private readonly participantRepository: ParticipantRepository,
  ) {}

  async createRegistrationLink(parentId: string, activityId: string) {
    const parent = await this.parentRepository.findByUuid(parentId);
    const activity = await this.activityRepository.findByUuid(activityId);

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

    const activity = await this.activityRepository.findByUuid(
      registrationLink.activityId,
    );
    const parent = await this.parentRepository.findByUuid(
      registrationLink.parentId,
    );

    const activityParticipants =
      await this.activityParticipantRepository.findByActivityId(
        registrationLink.activityId,
        registrationLink.parentId,
      );

    if (parent == null || activity == null) {
      throw new NotFoundException(
        'No parent or activity found for this registration',
      );
    }
    const { person, ...parentData } = parent;
    return {
      id: registrationLink.id,
      createdAt: registrationLink.createdAt,
      updatedAt: registrationLink.updatedAt,
      participands:
        activityParticipants?.map(({ participand, registerd }) => {
          const { person, ...participant } = participand;
          return {
            ...participant,
            name: person.name,
            lastName: person.lastName,
            email: person.email,
            registered: registerd,
          };
        }) ?? [],
      activity: activity,
      parent: {
        ...parentData,
        name: person.name,
        lastName: person.lastName,
        email: person.email,
      },
    };
  }

  async registerParticipand(
    participandId: string,
    activityId: string,
    register: boolean,
  ) {
    const participand =
      await this.participantRepository.findByUuid(participandId);

    if (participand == null) {
      throw new NotFoundException(
        `No Participand with id ${participandId} found`,
      );
    }

    const activity = await this.activityRepository.findByUuid(activityId);

    if (activity == null) {
      throw new NotFoundException(`No Activity with id ${activityId} found`);
    }

    const activityParticipant =
      await this.activityParticipantRepository.findByActivityAndParticipant(
        activityId,
        participandId,
      );

    if (activityParticipant == null) {
      throw new NotFoundException(
        `Participand ${participandId} is not registered for activity ${activityId}`,
      );
    }

    return this.activityParticipantRepository.updateRegistration(
      activityId,
      participandId,
      register,
    );
  }
}
