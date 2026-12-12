import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from '../../src/api/service/auth.service';
import { Role } from '../../src/generated/prisma/enums';

describe('AuthService', () => {
  const jwtService = { signAsync: jest.fn(), verifyAsync: jest.fn() };
  const userRepository = {
    findUserByUsername: jest.fn(),
    findByUuid: jest.fn(),
    createUser: jest.fn(),
    setPassword: jest.fn(),
  };
  const leaderRepository = { findByUuid: jest.fn() };
  const configService = {
    jwtSecret: 'test-secret',
    signupBaseUrl: 'http://localhost:5173/signup/',
    signupTokenExpiresInSeconds: 600,
  };
  const mailService = {
    renderTemplate: jest.fn().mockResolvedValue('<html></html>'),
    sendMail: jest.fn(),
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      jwtService as never,
      userRepository as never,
      leaderRepository as never,
      configService as never,
      mailService as never,
    );
  });

  it('creates a user without a password', async () => {
    userRepository.findUserByUsername.mockResolvedValue(null);
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      personId: 'person-1',
    });
    userRepository.createUser.mockResolvedValue({ id: 'user-1' });

    await expect(
      service.createUser('leader@example.com', 'leader-1', Role.USER),
    ).resolves.toEqual({ id: 'user-1' });

    expect(userRepository.createUser).toHaveBeenCalledWith({
      role: Role.USER,
      username: 'leader@example.com',
      person: { connect: { id: 'person-1' } },
    });
  });

  it('rejects duplicate usernames and missing leaders', async () => {
    userRepository.findUserByUsername.mockResolvedValue({ id: 'existing' });
    await expect(
      service.createUser('existing', 'leader-1', Role.USER),
    ).rejects.toBeInstanceOf(BadRequestException);

    userRepository.findUserByUsername.mockResolvedValue(null);
    leaderRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.createUser('new', 'leader-1', Role.USER),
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

  it('rejects unknown, invalid, leaderless and not yet activated users', async () => {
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

    userRepository.findUserByUsername.mockResolvedValue({
      id: 'user-1',
      username: 'user',
      password: null,
      person: { leader: { id: 'leader-1' } },
    });
    await expect(service.login('user', '')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  describe('signup', () => {
    const realJwt = new JwtService({ secret: 'test-secret' });

    beforeEach(() => {
      jwtService.signAsync.mockImplementation(
        (payload: object, options?: object) =>
          realJwt.signAsync(payload, options),
      );
      jwtService.verifyAsync.mockImplementation(
        (token: string, options?: object) =>
          realJwt.verifyAsync(token, options),
      );
    });

    async function inviteToken(): Promise<string> {
      await service.sendSignupInvite('user-1', 'max@example.com', 'Max');
      const [, values] = mailService.renderTemplate.mock.calls[0] as [
        string,
        { SIGNUP_URL: string },
      ];
      return decodeURIComponent(values.SIGNUP_URL.split('/').pop()!);
    }

    it('emails an invite link to the signup page', async () => {
      await service.sendSignupInvite('user-1', 'max@example.com', 'Max');

      expect(mailService.renderTemplate).toHaveBeenCalledWith(
        'leader-invitation.html',
        {
          NAME: 'Max',
          SIGNUP_URL: expect.stringMatching(
            /^http:\/\/localhost:5173\/signup\/[^/]+$/,
          ),
        },
      );
      expect(mailService.sendMail).toHaveBeenCalledWith(
        'max@example.com',
        'Einladung zum Leiterbereich',
        '<html></html>',
        expect.stringContaining('http://localhost:5173/signup/'),
      );
    });

    it('sets a hashed password with a valid invite token', async () => {
      const token = await inviteToken();
      userRepository.findByUuid.mockResolvedValue({
        id: 'user-1',
        password: null,
      });

      await service.createLogin(token, 'a-very-secure-password');

      const [userId, hash] = userRepository.setPassword.mock.calls[0] as [
        string,
        string,
      ];
      expect(userId).toBe('user-1');
      await expect(
        bcrypt.compare('a-very-secure-password', hash),
      ).resolves.toBe(true);
    });

    it('rejects a link whose password was already set', async () => {
      const token = await inviteToken();
      userRepository.findByUuid.mockResolvedValue({
        id: 'user-1',
        password: 'existing-hash',
      });

      await expect(
        service.createLogin(token, 'a-very-secure-password'),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(userRepository.setPassword).not.toHaveBeenCalled();
    });

    it('rejects login tokens and invalid tokens', async () => {
      const loginToken = await realJwt.signAsync({ sub: 'user-1' });

      await expect(
        service.createLogin(loginToken, 'a-very-secure-password'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(
        service.createLogin('not-a-token', 'a-very-secure-password'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(userRepository.setPassword).not.toHaveBeenCalled();
    });

    it('signs invite tokens with a secret the login guard does not accept', async () => {
      const token = await inviteToken();

      await expect(realJwt.verifyAsync(token)).rejects.toThrow();
    });
  });
});
