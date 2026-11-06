import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ActivityModule } from './api/activity.module';
import { ParticipantModule } from './api/participant.module';
import { ParentModule } from './api/parent.module';
import { LeaderModule } from './api/leader.module';
import { LevelModule } from './api/level.module';
import { MailModule } from './utils/mail/mail.module';
import { RegistrationLinkModule } from './api/registration_link.module';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './api/auth.module';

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
