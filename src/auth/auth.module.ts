import { forwardRef, Global, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { UserRepository } from './user.repository';
import { LeaderModule } from '../leader/leader.module';
import { ConfigService } from '../config/config.service';
import { AuthGuard } from './auth.guard';

@Global()
@Module({
  imports: [
    forwardRef(() => LeaderModule),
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
  providers: [AuthService, UserRepository, AuthGuard],
  controllers: [AuthController],
  exports: [AuthService, AuthGuard, JwtModule],
})
export class AuthModule {}
