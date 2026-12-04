import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import {
  CreateLeaderPayload,
  UpdateLeaderPayload,
} from 'src/api/payload/leader.payload';
import { AuthService } from 'src/api/service/auth.service';
import { LevelRepository } from 'src/database/repository/level.repository';
import { Role } from 'src/generated/prisma/enums';
import type { Prisma } from 'src/generated/prisma/client';
import { LeaderResponse } from 'src/api/response/leader.response';
import type { LeaderWithPersonAndUser } from 'src/database/repository/leader.repository';

@Injectable()
export class LeaderService {
  constructor(
    private readonly leaderRepository: LeaderRepository,
    private readonly levelRepository: LevelRepository,
    private authService: AuthService,
  ) { }

  async listLeader(): Promise<LeaderResponse[]> {
    const leaders = await this.leaderRepository.list();
    return leaders.map(toLeaderResponse);
  }
  async insertLeader(payload: CreateLeaderPayload): Promise<LeaderResponse> {
    const level = await this.levelRepository.findByUuid(payload.LevelId);
    if (level == null) {
      throw new NotFoundException(
        `Level with id "${payload.LevelId}" was not found`,
      );
    }
    const insertedLeader = await this.leaderRepository.insertLeader({
      scoutsName: payload.scoutsName,
      level: {
        connect: { id: payload.LevelId },
      },
      person: {
        create: {
          name: payload.name,
          lastName: payload.lastName,
          email: payload.email,
        },
      },
    });

    const user = await this.authService.createUser(
      payload.email,
      insertedLeader.id,
      payload.role ?? Role.USER,
    );

    await this.authService.sendSignupInvite(
      user.id,
      payload.email,
      payload.name,
    );

    // The user is created after the leader, so the inserted leader has none yet.
    return toLeaderResponse({
      ...insertedLeader,
      person: { ...insertedLeader.person, user },
    });
  }

  async updateLeader(
    id: string,
    payload: UpdateLeaderPayload,
  ): Promise<LeaderResponse> {
    const foundLeader = await this.leaderRepository.findByUuid(id);
    if (foundLeader == null) {
      throw new NotFoundException(`Leader with id "${id}" was not found`);
    }

    const updateData: Prisma.LeaderUpdateInput = {};
    const personData: Prisma.PersonUpdateInput = {};

    if (payload.name != null) personData.name = payload.name;
    if (payload.lastName != null) personData.lastName = payload.lastName;
    if (payload.email != null) personData.email = payload.email;
    if (payload.role != null) {
      personData.user = { update: { role: payload.role } };
    }
    if (payload.scoutsName != null) updateData.scoutsName = payload.scoutsName;
    if (payload.LevelId != null) {
      const level = await this.levelRepository.findByUuid(payload.LevelId);
      if (level == null) {
        throw new NotFoundException(
          `Level with id "${payload.LevelId}" was not found`,
        );
      }
      updateData.level = { connect: { id: payload.LevelId } };
    }
    if (Object.keys(personData).length > 0) {
      updateData.person = { update: personData };
    }

    const updatedLeader = await this.leaderRepository.updateLeader(
      id,
      updateData,
    );
    return toLeaderResponse(updatedLeader);
  }

  async deleteLeader(id: string, currentUserId: string): Promise<void> {
    const leader = await this.leaderRepository.findByUuid(id);
    if (leader == null) {
      throw new NotFoundException(`Leader with id "${id}" was not found`);
    }
    if (leader.person.user?.id === currentUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }

    const activityCount = await this.leaderRepository.countActivities(id);
    if (activityCount > 0) {
      throw new ConflictException(
        `Leader is still assigned to ${activityCount} activity(ies)`,
      );
    }

    await this.leaderRepository.deleteLeader(id, leader.personId);
  }
}

function toLeaderResponse({
  person,
  ...leader
}: LeaderWithPersonAndUser): LeaderResponse {
  return {
    ...leader,
    name: person.name,
    lastName: person.lastName,
    email: person.email,
    role: person.user?.role ?? null,
  };
}
