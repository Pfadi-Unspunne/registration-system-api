import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

interface TokenPayload {
  sub: string;
  username: string;
}

export type AuthenticatedRequest = Request & {
  user: {
    userId: string;
    username: string;
  };
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization: string | undefined = request.headers.authorization;
    const token: string | undefined = authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      const tokenPayload =
        await this.jwtService.verifyAsync<TokenPayload>(token);
      request.user = {
        userId: tokenPayload.sub,
        username: tokenPayload.username,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(message);
      throw new UnauthorizedException();
    }
    return true;
  }
}
