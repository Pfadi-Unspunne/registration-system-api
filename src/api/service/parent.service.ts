import { Injectable } from '@nestjs/common';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { CreateParentPayload } from 'src/api/payload/parent.payload';

@Injectable()
export class ParentService {
  constructor(private readonly parentRepository: ParentRepository) {}

  async listParents() {
    const parents = await this.parentRepository.listParents();
    return parents.map(({ person, ...parent }) => ({
      ...parent,
      name: person.name,
      lastName: person.lastName,
      email: person.email,
    }));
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
    const { person, ...parentData } = parent;
    return {
      ...parentData,
      name: person.name,
      lastName: person.lastName,
      email: person.email,
    };
  }
}
