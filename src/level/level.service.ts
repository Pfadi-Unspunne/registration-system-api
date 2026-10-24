import { Injectable } from '@nestjs/common';
import { LevelRepository } from './level.repository';
import { CreateLevelPayload } from './level.payload';

@Injectable()
export class LevelService {
  constructor(private readonly levelRepository: LevelRepository) {}

  async insertLevel(payload: CreateLevelPayload) {
    return this.levelRepository.insertLevel(payload);
  }
}
