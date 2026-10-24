import { Injectable } from '@nestjs/common';
import { ParentRepository } from './parent.repository';
import { CreateParentPayload } from './parent.payload';

@Injectable()
export class ParentService {
  constructor(private readonly parentRepository: ParentRepository) {}

  async insertParent(payload: CreateParentPayload) {
    return this.parentRepository.insertParent(payload);
  }
}
