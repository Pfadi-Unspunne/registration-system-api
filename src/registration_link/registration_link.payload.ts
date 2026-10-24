import { IsUUID } from 'class-validator';

export class GetRegistrationLinkPayload {
  @IsUUID()
  id!: string;
}
