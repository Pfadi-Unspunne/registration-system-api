import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from 'src/generated/prisma/client';
import { ParentRepository } from 'src/database/repository/parent.repository';
import {
  CreateParentPayload,
  UpdateParentPayload,
} from 'src/api/payload/parent.payload';

type ParentWithPerson = Prisma.ParentGetPayload<{ include: { person: true } }>;

@Injectable()
export class ParentService {
  constructor(private readonly parentRepository: ParentRepository) {}

  async listParents() {
    const parents = await this.parentRepository.listParents();
    return parents.map(toParentResponse);
  }

  async insertParent(payload: CreateParentPayload) {
    const parent = await this.parentRepository.insertParent({
      person: {
        create: {
          name: payload.name,
          lastName: payload.lastName,
          email: payload.email,
        },
      },
    });
    return toParentResponse(parent);
  }

  async updateParent(id: string, payload: UpdateParentPayload) {
    const foundParent = await this.parentRepository.findByUuid(id);
    if (foundParent == null) {
      throw new NotFoundException(`No parent with id "${id}" found`);
    }

    const personData: Prisma.PersonUpdateInput = {};
    if (payload.name != null) personData.name = payload.name;
    if (payload.lastName != null) personData.lastName = payload.lastName;
    if (payload.email != null) personData.email = payload.email;

    const parent = await this.parentRepository.updateParent(id, {
      person: { update: personData },
    });
    return toParentResponse(parent);
  }

  async deleteParent(id: string): Promise<void> {
    const parent = await this.parentRepository.findByUuidWithUsage(id);
    if (parent == null) {
      throw new NotFoundException(`No parent with id "${id}" found`);
    }

    const children = parent._count.partisipantParents;
    if (children > 0) {
      throw new ConflictException(
        `Parent is still linked to ${children} participant(s)`,
      );
    }

    await this.parentRepository.deleteParent(id, parent.personId);
  }
}

function toParentResponse({ person, ...parent }: ParentWithPerson) {
  return {
    ...parent,
    name: person.name,
    lastName: person.lastName,
    email: person.email,
  };
}
