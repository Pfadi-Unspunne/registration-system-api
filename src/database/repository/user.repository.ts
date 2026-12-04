import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/browser';
import { DatabaseService } from '../database.service';

@Injectable()
export class UserRepository {
  constructor(private readonly databaseService: DatabaseService) { }

  async findByUuid(id: string) {
    return this.databaseService.user.findUnique({
      where: { id },
    });
  }
  async createUser(user: Prisma.UserCreateInput) {
    return this.databaseService.user.create({ data: user });
  }

  async findUserByUsername(username: string) {
    return this.databaseService.user.findUnique({
      where: { username },
      include: {
        person: {
          include: {
            leader: true,
          },
        },
      },
    });
  }

  async setPassword(id: string, password: string) {
    return this.databaseService.user.update({
      where: { id },
      data: { password },
    });
  }
}
