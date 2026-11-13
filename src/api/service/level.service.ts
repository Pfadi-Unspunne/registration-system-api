import { Injectable } from '@nestjs/common';
import { LevelRepository } from 'src/database/repository/level.repository';
import { CreateLevelPayload } from 'src/api/payload/level.payload';
import { Level } from 'generated/prisma/browser';

@Injectable()
export class LevelService {
  constructor(private readonly levelRepository: LevelRepository) {}

  async insertLevel(payload: CreateLevelPayload) {
    return this.levelRepository.insertLevel(payload);
  }

  async listLevels(): Promise<Level[]> {
    return this.levelRepository.listLevels();
  }
}
