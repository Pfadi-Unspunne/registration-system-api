import { NotFoundException } from '@nestjs/common';
import { LeaderService } from '../../src/api/service/leader.service';

describe('LeaderService', () => {
  const leaderRepository = {
    insertLeader: jest.fn(),
  };
  const levelRepository = {
    findByUuid: jest.fn(),
  };
  const authService = {
    createUser: jest.fn(),
  };
  let service: LeaderService;

  const payload = {
    name: 'Max',
    lastName: 'Mustermann',
    scoutsName: 'Max Wolf',
    email: 'max@example.com',
    LevelId: 'level-1',
    password: 'a-very-secure-password',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LeaderService(
      leaderRepository as never,
      levelRepository as never,
      authService as never,
    );
  });

  it('rejects leaders with an unknown level', async () => {
    levelRepository.findByUuid.mockResolvedValue(null);

    await expect(service.insertLeader(payload)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(leaderRepository.insertLeader).not.toHaveBeenCalled();
  });

  it('creates a leader, user account, and flattened response', async () => {
    levelRepository.findByUuid.mockResolvedValue({ id: 'level-1' });
    leaderRepository.insertLeader.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
      scoutsName: 'Max Wolf',
      person: {
        name: 'Max',
        lastName: 'Mustermann',
        email: 'max@example.com',
      },
    });
    authService.createUser.mockResolvedValue({ id: 'user-1' });

    await expect(service.insertLeader(payload)).resolves.toEqual({
      id: 'leader-1',
      LevelId: 'level-1',
      scoutsName: 'Max Wolf',
      name: 'Max',
      lastName: 'Mustermann',
      email: 'max@example.com',
    });

    expect(leaderRepository.insertLeader).toHaveBeenCalledWith({
      scoutsName: 'Max Wolf',
      level: { connect: { id: 'level-1' } },
      person: {
        create: {
          name: 'Max',
          lastName: 'Mustermann',
          email: 'max@example.com',
        },
      },
    });
    expect(authService.createUser).toHaveBeenCalledWith(
      'max@example.com',
      'a-very-secure-password',
      'leader-1',
    );
  });
});
