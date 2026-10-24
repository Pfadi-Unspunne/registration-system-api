import { Injectable } from '@nestjs/common';
import { LeaderRepository } from './leader.repository';
import { CreateLeaderPayload } from './leader.payload';

@Injectable()
export class LeaderService {
  constructor(private readonly leaderRepository: LeaderRepository) {}

  async insertLeader(payload: CreateLeaderPayload) {
    return this.leaderRepository.insertLeader(payload);
  }
}
