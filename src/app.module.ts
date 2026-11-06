import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ActivityModule } from './activity/activity.module';
import { ParticipantModule } from './participant/participant.module';
import { ParentModule } from './parent/parent.module';
import { LeaderModule } from './leader/leader.module';
import { LevelModule } from './level/level.module';
import { MailModule } from './mail/mail.module';
import { RegistrationLinkModule } from './registration_link/registration_link.module';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    DatabaseModule,
    ActivityModule,
    ParticipantModule,
    ParentModule,
    LeaderModule,
    LevelModule,
    MailModule,
    RegistrationLinkModule,
    ConfigModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
