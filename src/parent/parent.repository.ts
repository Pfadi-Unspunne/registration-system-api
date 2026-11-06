import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ParentRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listParents() {
    return this.databaseService.parent.findMany();
  }

  async insertParent(parent: Prisma.ParentUncheckedCreateInput) {
    return this.databaseService.parent.create({ data: parent });
  }
}
