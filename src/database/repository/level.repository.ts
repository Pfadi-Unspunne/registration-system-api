import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class LevelRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listLevels() {
    return this.databaseService.level.findMany();
  }

  async findByUuid(id: string) {
    return this.databaseService.level.findUnique({ where: { id } });
  }

  async insertLevel(level: Prisma.LevelUncheckedCreateInput) {
    return this.databaseService.level.create({ data: level });
  }

  async updateLevel(id: string, level: Prisma.LevelUpdateInput) {
    return this.databaseService.level.update({
      where: { id },
      data: level,
    });
  }

  async findByUuidWithUsage(id: string) {
    return this.databaseService.level.findUnique({
      where: { id },
      include: {
        _count: {
          select: { participants: true, leaders: true, activities: true },
        },
      },
    });
  }

  async deleteLevel(id: string) {
    return this.databaseService.level.delete({ where: { id } });
  }
}
