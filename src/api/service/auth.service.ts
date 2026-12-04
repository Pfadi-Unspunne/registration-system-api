import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/database/repository/user.repository';
import * as bcrypt from 'bcrypt';
import { LeaderRepository } from 'src/database/repository/leader.repository';
import { LoginResponse } from 'src/api/response/login.response';
import { Role } from 'src/generated/prisma/enums';
import { ConfigService } from 'src/config/config.service';
import { MailService } from 'src/utils/mail/mail.service';

const SIGNUP_TOKEN_PURPOSE = 'signup';

interface SignupTokenPayload {
  sub: string;
  purpose?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly leaderRepository: LeaderRepository,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) { }

  async createUser(username: string, leaderId: string, role: Role) {
    if (await this.userRepository.findUserByUsername(username)) {
      throw new BadRequestException(
        `User with username: ${username} alredy exists`,
      );
    }
    const leader = await this.leaderRepository.findByUuid(leaderId);
    if (leader == null) {
      throw new BadRequestException(`No leader with id ${leaderId} found`);
    }
    return this.userRepository.createUser({
      role: role,
      username,
      person: {
        connect: { id: leader.personId },
      },
    });
  }

  async login(username: string, password: string): Promise<LoginResponse> {
    const user = await this.userRepository.findUserByUsername(username);

    if (user == null || user.password == null) {
      throw new UnauthorizedException();
    }

    if (!(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException();
    }

    const leaderId = user.person.leader?.id;
    if (!leaderId) {
      throw new UnauthorizedException();
    }
    const token = await this.generateJwtToken(user);

    return {
      sub: user.id,
      leaderId,
      token: token,
      role: user.role,
    };
  }

  async generateJwtToken(user: {
    id: string;
    username: string;
    person: { leader: { id: string } | null };
  }) {
    const tokenPayload = {
      sub: user.id,
      username: user.username,
      leaderId: user.person.leader?.id,
    };

    const token = await this.jwtService.signAsync(tokenPayload);

    return token;
  }

  async sendSignupInvite(userId: string, email: string, name: string) {
    const token = await this.generateSignupToken(userId);
    const signupUrl = `${this.configService.signupBaseUrl.replace(/\/$/, '')}/${encodeURIComponent(token)}`;

    const html = await this.mailService.renderTemplate(
      'leader-invitation.html',
      { NAME: name, SIGNUP_URL: signupUrl },
    );
    const text = [
      `Hallo ${name}`,
      '',
      'Für dich wurde ein Konto im Leiterbereich erstellt.',
      'Lege über diesen Link dein Passwort fest:',
      signupUrl,
    ].join('\n');

    await this.mailService.sendMail(
      email,
      'Einladung zum Leiterbereich',
      html,
      text,
    );
  }

  async createLogin(token: string, password: string): Promise<void> {
    const userId = await this.verifySignupToken(token);
    const user = await this.userRepository.findByUuid(userId);
    if (user == null) {
      throw new UnauthorizedException();
    }
    if (user.password != null) {
      throw new ConflictException('Password has already been set');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);
    await this.userRepository.setPassword(user.id, hashedPassword);
  }

  private generateSignupToken(userId: string) {
    return this.jwtService.signAsync(
      { sub: userId, purpose: SIGNUP_TOKEN_PURPOSE },
      {
        secret: this.signupSecret(),
        expiresIn: this.configService.signupTokenExpiresInSeconds,
      },
    );
  }

  private async verifySignupToken(token: string): Promise<string> {
    let payload: SignupTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<SignupTokenPayload>(token, {
        secret: this.signupSecret(),
      });
    } catch {
      throw new UnauthorizedException();
    }
    if (payload.purpose !== SIGNUP_TOKEN_PURPOSE || !payload.sub) {
      throw new UnauthorizedException();
    }
    return payload.sub;
  }

  private signupSecret() {
    return `${this.configService.jwtSecret}:${SIGNUP_TOKEN_PURPOSE}`;
  }
}
