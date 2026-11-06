import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/database/repository/user.repository';
import * as bcrypt from 'bcrypt';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import { User } from 'generated/prisma/browser';
import { LoginResponse } from 'src/api/response/login.response';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly leaderRepository: LeaderRepository,
  ) {}

  async createUser(username: string, password: string, leaderId: string) {
    if (await this.userRepository.findUserByUsername(username)) {
      throw new BadRequestException(
        `User with username: ${username} alredy exists`,
      );
    }
    const leader = await this.leaderRepository.findByUuid(leaderId);
    if (leader == null) {
      throw new BadRequestException(`No leader with id ${leaderId} found`);
    }
    const salt = await bcrypt.genSalt();
    const hashedPassword: string = await bcrypt.hash(password, salt);
    return this.userRepository.createUser(
      {
        username: username,
        password: hashedPassword,
      },
      leaderId,
    );
  }
  async login(username: string, password: string): Promise<LoginResponse> {
    const user = await this.userRepository.findUserByUsername(username);

    if (user == null) {
      throw new UnauthorizedException();
    }

    if (!(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException();
    }

    const token = await this.generateJwtToken(user);

    return {
      sub: user.id,
      leaderId: user.leaderId,
      token: token,
    };
  }

  async generateJwtToken(user: User) {
    const tokenPayload = {
      sub: user.id,
      username: user.username,
      leaderId: user.leaderId,
    };

    const token = await this.jwtService.signAsync(tokenPayload);

    return token;
  }
}
