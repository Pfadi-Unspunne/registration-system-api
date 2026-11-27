import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { UserRepository } from 'src/database/repository/user.repository';
import { Role } from 'src/generated/prisma/enums';

type AuthenticatedRequest = Request & {
  user?: {
    userId: string;
    username: string;
  };
};

/**
 * Must run after AuthGuard, which verifies the token and sets request.user:
 * `@UseGuards(AuthGuard, AdminGuard)`.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private userRepository: UserRepository) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.user) {
      throw new UnauthorizedException();
    }

    const foundUser = await this.userRepository.findByUuid(request.user.userId);
    if (!foundUser) {
      throw new UnauthorizedException();
    }
    if (foundUser.role !== Role.ADMIN) {
      throw new ForbiddenException();
    }
    return true;
  }
}
