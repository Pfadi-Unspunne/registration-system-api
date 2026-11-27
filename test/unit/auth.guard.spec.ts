import { UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '../../src/api/guard/auth.guard';

describe('AuthGuard', () => {
  const jwtService = { verifyAsync: jest.fn() };
  const guard = new AuthGuard(jwtService as never);

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('rejects requests without a token', async () => {
    const request = { headers: {} };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    };

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('stores the verified user on the request', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: 'user-1',
      username: 'leader@example.com',
    });
    const request = { headers: { authorization: 'Bearer token' } };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    };

    await expect(guard.canActivate(context as never)).resolves.toBe(true);
    expect(request).toHaveProperty('user', {
      userId: 'user-1',
      username: 'leader@example.com',
    });
  });

  it('rejects invalid tokens', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('invalid token'));
    const request = { headers: { authorization: 'Bearer token' } };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    };

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
