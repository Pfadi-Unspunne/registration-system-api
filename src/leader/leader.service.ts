import { Injectable, NotFoundException } from '@nestjs/common';
import { LeaderRepository } from './leader.repository';
import { CreateLeaderPayload } from './leader.payload';

@Injectable()
export class LeaderService {
  constructor(private readonly leaderRepository: LeaderRepository) {}

  async insertLeader(payload: CreateLeaderPayload) {
    const level = await this.leaderRepository.getLevelByUuid(payload.LevelId)
    if(level == null){
      throw new NotFoundException(
        `Level with id "${payload.LevelId}" was not found`,
      );
    }
    return this.leaderRepository.insertLeader(payload);
  }
}
