import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ActivityRepository } from 'src/database/repository/activity.repository';
import { ActivityParticipantRepository } from 'src/database/repository/activity_participant.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { ParticipantRepository } from 'src/database/repository/participant.repository';
import { RegistrationLinkResponse } from 'src/api/response/registration_link.response';
import { RegistrationTokenPayload } from 'src/api/payload/registration_link.payload';

import { JwtService } from '@nestjs/jwt';

@Injectable()
export class RegistrationLinkService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private readonly activityParticipantRepository: ActivityParticipantRepository,
    private readonly parentRepository: ParentRepository,
    private readonly participantRepository: ParticipantRepository,
    private readonly jwtService: JwtService,
  ) { }

  async createRegistrationLink(
    parentId: string,
    activityId: string,
  ): Promise<string> {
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

    const tokenPayload: RegistrationTokenPayload = {
      parentId: parentId,
      activityId: activityId,
    };
    return this.jwtService.signAsync(tokenPayload);
  }

  async getRegistrationLinkData(
    token: string,
  ): Promise<RegistrationLinkResponse> {
    const registrationLink: RegistrationTokenPayload =
      this.jwtService.decode(token);

    if (!registrationLink) {
      throw new NotFoundException('Registration Link is invalid');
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
    registrationToken: string,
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

    const registrationLink: RegistrationTokenPayload =
      this.jwtService.decode(registrationToken);

    if (registrationLink == null) {
      throw new NotFoundException('no such registration Link found');
    }

    const activityParticipant =
      await this.activityParticipantRepository.findByActivityAndParticipant(
        activityId,
        participandId,
      );

    if (activityParticipant == null) {
      throw new NotFoundException('No such activity found');
    }

    if (
      registrationLink.activityId != activityId ||
      activityParticipant.participandId != participandId
    ) {
      throw new UnauthorizedException('You are not alowed to do this action');
    }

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
