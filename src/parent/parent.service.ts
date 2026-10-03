import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { ParentRepository } from './parent.repository';

@Injectable()
export class ParentService {
  constructor(private readonly parentRepository: ParentRepository) {}

  async insertParent(parent: Prisma.ParentUncheckedCreateInput) {
    return this.parentRepository.insertParent(parent);
  }
}
