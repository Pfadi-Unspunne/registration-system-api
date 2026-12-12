import { BadRequestException, NotFoundException } from '@nestjs/common';
import { LeaderService } from '../../src/api/service/leader.service';
import { Role } from '../../src/generated/prisma/enums';

describe('LeaderService', () => {
  const leaderRepository = {
    insertLeader: jest.fn(),
    findByUuid: jest.fn(),
    updateLeader: jest.fn(),
    deleteLeader: jest.fn(),
  };
  const levelRepository = {
    findByUuid: jest.fn(),
  };
  const authService = {
    createUser: jest.fn(),
    sendSignupInvite: jest.fn(),
  };
  let service: LeaderService;

  const payload = {
    name: 'Max',
    lastName: 'Mustermann',
    scoutsName: 'Max Wolf',
    email: 'max@example.com',
    LevelId: 'level-1',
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
    authService.createUser.mockResolvedValue({
      id: 'user-1',
      role: Role.USER,
    });

    await expect(service.insertLeader(payload)).resolves.toEqual({
      id: 'leader-1',
      LevelId: 'level-1',
      scoutsName: 'Max Wolf',
      name: 'Max',
      lastName: 'Mustermann',
      email: 'max@example.com',
      role: Role.USER,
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
      'leader-1',
      Role.USER,
    );
    expect(authService.sendSignupInvite).toHaveBeenCalledWith(
      'user-1',
      'max@example.com',
      'Max',
    );
  });

  it('creates the user account with the requested role', async () => {
    levelRepository.findByUuid.mockResolvedValue({ id: 'level-1' });
    leaderRepository.insertLeader.mockResolvedValue({
      id: 'leader-1',
      person: { name: 'Max', lastName: 'Mustermann', email: 'max@example.com' },
    });
    authService.createUser.mockResolvedValue({
      id: 'user-1',
      role: Role.ADMIN,
    });

    await service.insertLeader({ ...payload, role: Role.ADMIN });

    expect(authService.createUser).toHaveBeenCalledWith(
      'max@example.com',
      'leader-1',
      Role.ADMIN,
    );
  });

  describe('updateLeader', () => {
    it('rejects an unknown leader', async () => {
      leaderRepository.findByUuid.mockResolvedValue(null);

      await expect(
        service.updateLeader('leader-1', { name: 'Moritz' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(leaderRepository.updateLeader).not.toHaveBeenCalled();
    });

    it('rejects an unknown level', async () => {
      leaderRepository.findByUuid.mockResolvedValue({ id: 'leader-1' });
      levelRepository.findByUuid.mockResolvedValue(null);

      await expect(
        service.updateLeader('leader-1', { LevelId: 'level-2' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(leaderRepository.updateLeader).not.toHaveBeenCalled();
    });

    it('updates leader and person fields and returns a flattened response', async () => {
      leaderRepository.findByUuid.mockResolvedValue({ id: 'leader-1' });
      levelRepository.findByUuid.mockResolvedValue({ id: 'level-2' });
      leaderRepository.updateLeader.mockResolvedValue({
        id: 'leader-1',
        LevelId: 'level-2',
        scoutsName: 'Moritz Fuchs',
        person: {
          name: 'Moritz',
          lastName: 'Mustermann',
          email: 'max@example.com',
          user: { role: Role.ADMIN },
        },
      });

      await expect(
        service.updateLeader('leader-1', {
          name: 'Moritz',
          scoutsName: 'Moritz Fuchs',
          LevelId: 'level-2',
        }),
      ).resolves.toEqual({
        id: 'leader-1',
        LevelId: 'level-2',
        scoutsName: 'Moritz Fuchs',
        name: 'Moritz',
        lastName: 'Mustermann',
        email: 'max@example.com',
        role: Role.ADMIN,
      });

      expect(leaderRepository.updateLeader).toHaveBeenCalledWith('leader-1', {
        scoutsName: 'Moritz Fuchs',
        level: { connect: { id: 'level-2' } },
        person: { update: { name: 'Moritz' } },
      });
    });

    it("updates the user's role through the person", async () => {
      leaderRepository.findByUuid.mockResolvedValue({ id: 'leader-1' });
      leaderRepository.updateLeader.mockResolvedValue({
        id: 'leader-1',
        person: {
          name: 'Max',
          lastName: 'Mustermann',
          email: 'max@example.com',
        },
      });

      await service.updateLeader('leader-1', { role: Role.ADMIN });

      expect(leaderRepository.updateLeader).toHaveBeenCalledWith('leader-1', {
        person: { update: { user: { update: { role: Role.ADMIN } } } },
      });
    });

    it('does not touch the person when only leader fields change', async () => {
      leaderRepository.findByUuid.mockResolvedValue({ id: 'leader-1' });
      leaderRepository.updateLeader.mockResolvedValue({
        id: 'leader-1',
        person: {
          name: 'Max',
          lastName: 'Mustermann',
          email: 'max@example.com',
        },
      });

      await service.updateLeader('leader-1', { scoutsName: 'Max Bär' });

      expect(leaderRepository.updateLeader).toHaveBeenCalledWith('leader-1', {
        scoutsName: 'Max Bär',
      });
    });
  });

  describe('deleteLeader', () => {
    it('rejects an unknown leader', async () => {
      leaderRepository.findByUuid.mockResolvedValue(null);

      await expect(
        service.deleteLeader('leader-1', 'user-2'),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(leaderRepository.deleteLeader).not.toHaveBeenCalled();
    });

    it('rejects deleting your own account', async () => {
      leaderRepository.findByUuid.mockResolvedValue({
        id: 'leader-1',
        personId: 'person-1',
        person: { user: { id: 'user-1' } },
      });

      await expect(
        service.deleteLeader('leader-1', 'user-1'),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(leaderRepository.deleteLeader).not.toHaveBeenCalled();
    });

    it('deletes the leader through the repository', async () => {
      leaderRepository.findByUuid.mockResolvedValue({
        id: 'leader-1',
        personId: 'person-1',
        person: { user: { id: 'user-1' } },
      });

      await service.deleteLeader('leader-1', 'user-2');

      expect(leaderRepository.deleteLeader).toHaveBeenCalledWith(
        'leader-1',
        'person-1',
      );
    });
  });
});
