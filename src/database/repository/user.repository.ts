import { Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/browser';
import { DatabaseService } from '../database.service';

@Injectable()
export class UserRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async createUser(
    user: Prisma.UserCreateWithoutLeaderInput,
    leaderId: string,
  ) {
    return this.databaseService.user.create({
      data: { ...user, leaderId: leaderId },
    });
  }
  async findUserByUsername(username: string) {
    return await this.databaseService.user.findUnique({
      where: { username },
    });
  }
}
