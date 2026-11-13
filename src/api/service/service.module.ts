import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from 'src/config/config.module';
import { ConfigService } from 'src/config/config.service';
import { MailModule } from 'src/utils/mail/mail.module';
import { AuthGuard } from 'src/api/auth.guard';
import { ActivityService } from './activity.service';
import { AuthService } from './auth.service';
import { LeaderService } from './leader.service';
import { LevelService } from './level.service';
import { ParentService } from './parent.service';
import { ParticipantService } from './participant.service';
import { RegistrationLinkService } from './registration_link.service';
import { RepositoryModule } from 'src/database/repository/repository.module';
import { FilterService } from './filter.service';

const services = [
  ActivityService,
  AuthService,
  LeaderService,
  LevelService,
  ParentService,
  ParticipantService,
  RegistrationLinkService,
  FilterService,
];

@Module({
  imports: [
    RepositoryModule,
    MailModule,
    ConfigModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.jwtSecret,
        signOptions: {
          expiresIn: configService.jwtExpiresInSeconds,
        },
      }),
    }),
  ],
  providers: [...services, AuthGuard],
  exports: [...services, AuthGuard, JwtModule],
})
export class ServiceModule {}
