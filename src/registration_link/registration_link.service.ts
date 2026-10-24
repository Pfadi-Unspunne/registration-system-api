import { Injectable } from '@nestjs/common';
import { RegistrationLinkRepository } from './registration_link.repository';

@Injectable()
export class RegistrationLinkService {
  constructor(
    private readonly registrationLinkRepository: RegistrationLinkRepository,
  ) {}

  async createRegistrationLink(parentId: string, activityId: string) {
    return this.registrationLinkRepository.createRegistrationLink(
      parentId,
      activityId,
    );
  }
}
