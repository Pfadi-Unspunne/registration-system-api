import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { RegistrationLinkService } from './registration_link.service';
import {
  GetRegistrationLinkPayload,
  RegisterParticipandPayload,
} from './registration_link.payload';
import { RegistrationLinkResponse } from './registration_link.response';

@Controller('registration-link')
export class RegistrationLinkController {
  constructor(
    private readonly registrationLinkService: RegistrationLinkService,
  ) {}

  @Get(':id')
  getRegistrationLinkData(
    @Param() payload: GetRegistrationLinkPayload,
  ): Promise<RegistrationLinkResponse> {
    return this.registrationLinkService.getRegistrationLinkData(payload.id);
  }

  @Patch('')
  registerParticipand(@Body() payload: RegisterParticipandPayload) {
    return this.registrationLinkService.registerParticipand(
      payload.participandId,
      payload.registrationLinkId,
      payload.register,
    );
  }
}
