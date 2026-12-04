import { Injectable, NotFoundException } from '@nestjs/common';
import { FilterRepository } from 'src/database/repository/filter.repository';

@Injectable()
export class FilterService {
  constructor(private readonly filterRepository: FilterRepository) {}

  async listFilters() {
    return this.filterRepository.listFilters();
  }

  async insertFilter(filter: string, participantIds: string[] = []) {
    return this.filterRepository.insertFilter(filter, participantIds);
  }

  async deleteFilter(id: string): Promise<void> {
    const filter = await this.filterRepository.findByUuid(id);
    if (filter == null) {
      throw new NotFoundException(`No filter with id "${id}" found`);
    }

    await this.filterRepository.deleteFilter(id);
  }

  async updateFilter(
    id: string,
    filter: string,
    participantIds: string[] = [],
  ) {
    const existingFilter = await this.filterRepository.findByUuid(id);
    if (existingFilter == null) {
      throw new NotFoundException(`No filter with id "${id}" found`);
    }

    return this.filterRepository.updateFilter(id, filter, participantIds);
  }
}
