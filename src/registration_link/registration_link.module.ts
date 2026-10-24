import { Module } from '@nestjs/common';
import { RegistrationLinkService } from './registration_link.service';
import { RegistrationLinkController } from './registration_link.controller';
import { RegistrationLinkRepository } from './registration_link.repository';

@Module({
  controllers: [RegistrationLinkController],
  providers: [RegistrationLinkService, RegistrationLinkRepository],
  exports: [RegistrationLinkService],
})
export class RegistrationLinkModule {}
