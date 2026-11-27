import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from '../../src/api/service/auth.service';
import { Role } from '../../src/generated/prisma/enums';

describe('AuthService', () => {
  const jwtService = { signAsync: jest.fn() };
  const userRepository = {
    findUserByUsername: jest.fn(),
    createUser: jest.fn(),
  };
  const leaderRepository = { findByUuid: jest.fn() };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      jwtService as never,
      userRepository as never,
      leaderRepository as never,
    );
  });

  it('creates a user with a hashed password', async () => {
    userRepository.findUserByUsername.mockResolvedValue(null);
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      personId: 'person-1',
    });
    userRepository.createUser.mockResolvedValue({ id: 'user-1' });

    await expect(
      service.createUser(
        'leader@example.com',
        'password',
        'leader-1',
        Role.USER,
      ),
    ).resolves.toEqual({ id: 'user-1' });

    const data = userRepository.createUser.mock.calls[0][0];
    expect(data.username).toBe('leader@example.com');
    expect(data.role).toBe(Role.USER);
    expect(data.person).toEqual({ connect: { id: 'person-1' } });
    await expect(bcrypt.compare('password', data.password)).resolves.toBe(true);
  });

  it('rejects duplicate usernames and missing leaders', async () => {
    userRepository.findUserByUsername.mockResolvedValue({ id: 'existing' });
    await expect(
      service.createUser('existing', 'password', 'leader-1', Role.USER),
    ).rejects.toBeInstanceOf(BadRequestException);

    userRepository.findUserByUsername.mockResolvedValue(null);
    leaderRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.createUser('new', 'password', 'leader-1', Role.USER),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('logs in a user with a valid password and leader', async () => {
    userRepository.findUserByUsername.mockResolvedValue({
      id: 'user-1',
      username: 'leader@example.com',
      password: await bcrypt.hash('password', 4),
      person: { leader: { id: 'leader-1' } },
    });
    jwtService.signAsync.mockResolvedValue('jwt-token');

    await expect(
      service.login('leader@example.com', 'password'),
    ).resolves.toEqual({
      sub: 'user-1',
      leaderId: 'leader-1',
      token: 'jwt-token',
    });
  });

  it('rejects unknown, invalid, and leaderless users', async () => {
    userRepository.findUserByUsername.mockResolvedValue(null);
    await expect(service.login('unknown', 'password')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    userRepository.findUserByUsername.mockResolvedValue({
      id: 'user-1',
      username: 'user',
      password: await bcrypt.hash('other', 4),
      person: { leader: { id: 'leader-1' } },
    });
    await expect(service.login('user', 'wrong')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    userRepository.findUserByUsername.mockResolvedValue({
      id: 'user-1',
      username: 'user',
      password: await bcrypt.hash('password', 4),
      person: { leader: null },
    });
    await expect(service.login('user', 'password')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
