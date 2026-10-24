import { Controller, Get, Param } from '@nestjs/common';
import { RegistrationLinkService } from './registration_link.service';
import { GetRegistrationLinkPayload } from './registration_link.payload';
import { RegistrationLinkResponse } from './registration_link.response';

@Controller('registration-link')
export class RegistrationLinkController {
  constructor(private readonly registrationLinkService: RegistrationLinkService) { }

  @Get(":id")
  getRegistrationLinkData(
    @Param() payload: GetRegistrationLinkPayload,
  ): Promise<RegistrationLinkResponse> {
    return this.registrationLinkService.getRegistrationLinkData(payload.id);
  }
}
