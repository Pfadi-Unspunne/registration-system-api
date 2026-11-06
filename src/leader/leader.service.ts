import { Injectable, NotFoundException } from '@nestjs/common';
import { LeaderRepository } from './leader.repository';
import { CreateLeaderPayload } from './leader.payload';
import { AuthService } from 'src/auth/auth.service';

@Injectable()
export class LeaderService {
  constructor(
    private readonly leaderRepository: LeaderRepository,
    private authService: AuthService,
  ) { }

  async insertLeader(payload: CreateLeaderPayload) {
    const level = await this.leaderRepository.getLevelByUuid(payload.LevelId);
    if (level == null) {
      throw new NotFoundException(
        `Level with id "${payload.LevelId}" was not found`,
      );
    }
    const { password, ...leaderPayload } = payload;
    const insertedLeader = await this.leaderRepository.insertLeader(leaderPayload);

    await this.authService.createUser(
      payload.scoutsName,
      password,
      insertedLeader.id,
    );

    return insertedLeader;
  }
}
