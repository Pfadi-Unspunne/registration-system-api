import {
  ForbiddenException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ActivityRepository } from 'src/database/repository/activity.repository';
import { ActivityParticipantRepository } from 'src/database/repository/activity_participant.repository';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { RegistrationLinkResponse } from 'src/api/response/registration_link.response';
import {
  RegisterParticipandPayload,
  RegistrationTokenPayload,
} from 'src/api/payload/registration_link.payload';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class RegistrationLinkService {
  constructor(
    private readonly activityRepository: ActivityRepository,
    private readonly activityParticipantRepository: ActivityParticipantRepository,
    private readonly parentRepository: ParentRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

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

    const tokenPayload: RegistrationTokenPayload = { parentId, activityId };
    const secondsUntilActivityEnd = Math.floor(
      (activity.endDate.getTime() - Date.now()) / 1000,
    );

    return this.jwtService.signAsync(tokenPayload, {
      secret: this.configService.registrationJwtSecret,
      expiresIn: Math.max(1, secondsUntilActivityEnd),
    });
  }

  async getRegistrationLinkData(
    token: string,
  ): Promise<RegistrationLinkResponse> {
    const { parentId, activityId } = await this.verifyRegistrationToken(token);

    const [activity, parent, activityParticipants] = await Promise.all([
      this.activityRepository.findByUuid(activityId),
      this.parentRepository.findByUuid(parentId),
      this.activityParticipantRepository.findByActivityId(activityId, parentId),
    ]);

    if (parent == null || activity == null) {
      throw new NotFoundException(
        'No parent or activity found for this registration',
      );
    }

    const { person, ...parentData } = parent;
    return {
      participands: activityParticipants.map(({ participand, registerd }) => {
        const { person, ...participant } = participand;
        return {
          ...participant,
          name: person.name,
          lastName: person.lastName,
          email: person.email,
          registered: registerd,
        };
      }),
      activity,
      parent: {
        ...parentData,
        name: person.name,
        lastName: person.lastName,
        email: person.email,
      },
      comment: activityParticipants[0].comment,
    };
  }

  async registerParticipand(payload: RegisterParticipandPayload) {
    const registrationLink = await this.verifyRegistrationToken(
      payload.registrationToken,
    );

    if (registrationLink.activityId !== payload.activityId) {
      throw new ForbiddenException('You are not allowed to do this action');
    }

    const activity = await this.activityRepository.findByUuid(
      payload.activityId,
    );

    if (activity == null) {
      throw new NotFoundException(
        `No Activity with id ${payload.activityId} found`,
      );
    }

    if (activity.startDate <= new Date()) {
      throw new GoneException('Registration for this activity is closed');
    }

    const parentsParticipants =
      await this.activityParticipantRepository.findByActivityId(
        payload.activityId,
        registrationLink.parentId,
      );

    const isParentsParticipant = parentsParticipants.some(
      ({ participand }) => participand.id === payload.participandId,
    );

    if (!isParentsParticipant) {
      throw new ForbiddenException('You are not allowed to do this action');
    }

    return this.activityParticipantRepository.updateRegistration(
      payload.activityId,
      payload.participandId,
      payload.register,
      payload.comment,
    );
  }

  private async verifyRegistrationToken(
    token: string,
  ): Promise<RegistrationTokenPayload> {
    try {
      return await this.jwtService.verifyAsync<RegistrationTokenPayload>(
        token,
        { secret: this.configService.registrationJwtSecret },
      );
    } catch {
      throw new NotFoundException('Registration Link is invalid');
    }
  }
}
