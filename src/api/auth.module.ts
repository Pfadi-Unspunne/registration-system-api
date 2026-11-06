import { forwardRef, Global, Module } from '@nestjs/common';
import { AuthService } from 'src/api/auth.service';
import { AuthController } from 'src/api/controller/auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { UserRepository } from 'src/database/repository/user.repository';
import { LeaderModule } from 'src/api/leader.module';
import { ConfigService } from 'src/config/config.service';
import { AuthGuard } from 'src/api/auth.guard';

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
