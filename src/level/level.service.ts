import { Injectable } from '@nestjs/common';
import { LevelRepository } from './level.repository';
import { CreateLevelPayload } from './level.payload';
import { Level } from 'generated/prisma/browser';

@Injectable()
export class LevelService {
  constructor(private readonly levelRepository: LevelRepository) { }

  async insertLevel(payload: CreateLevelPayload) {
    return this.levelRepository.insertLevel(payload);
  }

  async listLevels(): Promise<Level[]> {
    return this.levelRepository.listLevels();
  }
}
