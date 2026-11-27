import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AdminGuard } from '../../src/api/guard/admin.guard';
import { Role } from '../../src/generated/prisma/enums';

describe('AdminGuard', () => {
  const userRepository = { findByUuid: jest.fn() };
  const guard = new AdminGuard(userRepository as never);

  const contextFor = (request: object) => ({
    switchToHttp: () => ({ getRequest: () => request }),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects requests that AuthGuard did not authenticate', async () => {
    const request = { headers: {} };

    await expect(
      guard.canActivate(contextFor(request) as never),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(userRepository.findByUuid).not.toHaveBeenCalled();
  });

  it('allows admins', async () => {
    userRepository.findByUuid.mockResolvedValue({
      id: 'user-1',
      role: Role.ADMIN,
    });
    const request = {
      user: { userId: 'user-1', username: 'admin@example.com' },
    };

    await expect(guard.canActivate(contextFor(request) as never)).resolves.toBe(
      true,
    );
    expect(userRepository.findByUuid).toHaveBeenCalledWith('user-1');
  });

  it('forbids users without the admin role', async () => {
    userRepository.findByUuid.mockResolvedValue({
      id: 'user-1',
      role: Role.USER,
    });
    const request = {
      user: { userId: 'user-1', username: 'leader@example.com' },
    };

    await expect(
      guard.canActivate(contextFor(request) as never),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects tokens for users that no longer exist', async () => {
    userRepository.findByUuid.mockResolvedValue(null);
    const request = {
      user: { userId: 'deleted-user', username: 'gone@example.com' },
    };

    await expect(
      guard.canActivate(contextFor(request) as never),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
