import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { DatabaseService } from '../database.service';

@Injectable()
export class ParentRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listParents() {
    return this.databaseService.parent.findMany({
      include: { person: true },
    });
  }

  async findByUuid(id: string) {
    return this.databaseService.parent.findUnique({
      where: { id },
      include: { person: true },
    });
  }

  async findByUuidWithUsage(id: string) {
    return this.databaseService.parent.findUnique({
      where: { id },
      include: { _count: { select: { partisipantParents: true } } },
    });
  }

  async findByParticipantIds(participantIds: string[]) {
    return this.databaseService.parent.findMany({
      where: {
        partisipantParents: {
          some: { participantId: { in: participantIds } },
        },
      },
      include: { person: true },
    });
  }

  async insertParent(parent: Prisma.ParentCreateInput) {
    return this.databaseService.parent.create({
      data: parent,
      include: { person: true },
    });
  }

  async updateParent(id: string, parent: Prisma.ParentUpdateInput) {
    return this.databaseService.parent.update({
      where: { id },
      data: parent,
      include: { person: true },
    });
  }

  /**
   * Deletes the parent, its registration links and its person record.
   * Links to participants are intentionally not removed: the service refuses to
   * delete a parent that still has children, and the FK (ON DELETE RESTRICT) backs that up.
   */
  async deleteParent(id: string, personId: string) {
    await this.databaseService.$transaction([
      this.databaseService.registrationLink.deleteMany({
        where: { parentId: id },
      }),
      this.databaseService.parent.delete({ where: { id } }),
      this.databaseService.person.delete({ where: { id: personId } }),
    ]);
  }
}
