import { Injectable, NotFoundException } from '@nestjs/common';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import { CreateLeaderPayload } from 'src/api/payload/leader.payload';
import { AuthService } from 'src/api/service/auth.service';
import { LevelRepository } from 'src/database/repository/level.repository';

@Injectable()
export class LeaderService {
  constructor(
    private readonly leaderRepository: LeaderRepository,
    private readonly levelRepository: LevelRepository,
    private authService: AuthService,
  ) {}

  async insertLeader(payload: CreateLeaderPayload) {
    const level = await this.levelRepository.findByUuid(payload.LevelId);
    if (level == null) {
      throw new NotFoundException(
        `Level with id "${payload.LevelId}" was not found`,
      );
    }
    const { password, ...leaderPayload } = payload;
    const insertedLeader = await this.leaderRepository.insertLeader({
      scoutsName: leaderPayload.scoutsName,
      level: {
        connect: { id: leaderPayload.LevelId },
      },
      person: {
        create: {
          name: leaderPayload.name,
          lastName: leaderPayload.lastName,
          email: leaderPayload.email,
        },
      },
    });

    await this.authService.createUser(
      payload.scoutsName,
      password,
      insertedLeader.id,
    );

    const { person, ...leader } = insertedLeader;
    return {
      ...leader,
      name: person.name,
      lastName: person.lastName,
      email: person.email,
    };
  }
}
