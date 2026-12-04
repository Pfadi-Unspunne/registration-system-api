import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database.service';

@Injectable()
export class FilterRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listFilters() {
    return this.databaseService.filter.findMany();
  }

  async findByUuid(id: string) {
    return this.databaseService.filter.findUnique({ where: { id } });
  }

  async insertFilter(filter: string, participantIds: string[] = []) {
    return this.databaseService.filter.create({
      data: {
        name: filter,
        participantFilters: {
          create: participantIds.map((participantId) => ({
            participant: {
              connect: { id: participantId },
            },
          })),
        },
      },
      include: {
        participantFilters: true,
      },
    });
  }
  /** Deletes the filter and its participant assignments. */
  async deleteFilter(id: string) {
    await this.databaseService.$transaction([
      this.databaseService.participantFilter.deleteMany({
        where: { filterid: id },
      }),
      this.databaseService.filter.delete({ where: { id } }),
    ]);
  }

  async updateFilter(
    id: string,
    filter: string,
    participantIds: string[] = [],
  ) {
    return this.databaseService.filter.update({
      where: { id },
      data: {
        name: filter,
        participantFilters: {
          deleteMany: {},
          create: participantIds.map((participantId) => ({
            participant: {
              connect: { id: participantId },
            },
          })),
        },
      },
      include: {
        participantFilters: true,
      },
    });
  }
}
