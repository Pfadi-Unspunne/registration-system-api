import { Injectable } from '@nestjs/common';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { CreateParentPayload } from 'src/api/payload/parent.payload';

@Injectable()
export class ParentService {
  constructor(private readonly parentRepository: ParentRepository) {}

  async listParents() {
    return this.parentRepository.listParents();
  }

  async insertParent(payload: CreateParentPayload) {
    return this.parentRepository.insertParent(payload);
  }
}
