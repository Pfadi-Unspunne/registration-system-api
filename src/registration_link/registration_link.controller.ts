import { Controller } from '@nestjs/common';
import { RegistrationLinkService } from './registration_link.service';

@Controller('registration-link')
export class RegistrationLinkController {
  constructor(private readonly registrationLinkService: RegistrationLinkService) {}
}
