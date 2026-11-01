import { Injectable, NotFoundException } from '@nestjs/common';
import { RegistrationLinkRepository } from './registration_link.repository';
import { RegistrationLinkResponse } from './registration_link.response';

@Injectable()
export class RegistrationLinkService {
  constructor(
    private readonly registrationLinkRepository: RegistrationLinkRepository,
  ) {}

  async createRegistrationLink(parentId: string, activityId: string) {

    const parent = this.registrationLinkRepository.findParentByUuid(parentId)
    const activity = this.registrationLinkRepository.findActivityByUuid(parentId)

    if (parent == null){
      throw new NotFoundException(
        `Parent with id "${parentId}" was not found`,
      );
    }

    if (activity == null){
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
