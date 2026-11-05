import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class LevelRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async listLevels() {
    return this.databaseService.level.findMany();
  }
  async insertLevel(level: Prisma.LevelUncheckedCreateInput) {
    return this.databaseService.level.create({ data: level });
  }
}
