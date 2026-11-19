import { IsBoolean, IsUUID } from 'class-validator';

export class GetRegistrationLinkPayload {
  @IsUUID()
  id!: string;
}
export class RegisterParticipandPayload {
  @IsUUID()
  participandId!: string;

  @IsUUID()
  activityId!: string;

  @IsUUID()
  registrationLink!: string;

  @IsBoolean()
  register!: boolean;
}
