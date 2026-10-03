import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { LevelRepository } from './level.repository';

@Injectable()
export class LevelService {
  constructor(private readonly levelRepository: LevelRepository) {}

  async insertLevel(level: Prisma.LevelUncheckedCreateInput) {
    return this.levelRepository.insertLevel(level);
  }
}
