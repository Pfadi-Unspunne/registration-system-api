import { Injectable, NotFoundException } from '@nestjs/common';
import { LevelRepository } from 'src/database/repository/level.repository';
import { CreateLevelPayload } from 'src/api/payload/level.payload';
import { Level } from '../../generated/prisma/browser';

@Injectable()
export class LevelService {
  constructor(private readonly levelRepository: LevelRepository) {}

  async insertLevel(payload: CreateLevelPayload) {
    return this.levelRepository.insertLevel(payload);
  }

  async updateLevel(id: string, payload: CreateLevelPayload) {
    const level = await this.levelRepository.findByUuid(id);
    if (level == null) {
      throw new NotFoundException(`No level with id "${id}" found`);
    }

    return this.levelRepository.updateLevel(id, {
      name: payload.name,
    });
  }

  async listLevels(): Promise<Level[]> {
    return this.levelRepository.listLevels();
  }
}
