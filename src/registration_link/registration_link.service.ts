import { Injectable, NotFoundException } from '@nestjs/common';
import { RegistrationLinkRepository } from './registration_link.repository';
import { RegistrationLinkResponse } from './registration_link.response';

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

  async getRegistrationLinkData(id: string): Promise<RegistrationLinkResponse> {
    const registrationLink = await this.registrationLinkRepository.findByUuid(id);
    if (!registrationLink) {
      throw new NotFoundException('Registration link not found');
    }

    const participands =
      await this.registrationLinkRepository.findPartisipandsByUuid(id);

    return {
      ...registrationLink,
      participands,
    };
  }
}
