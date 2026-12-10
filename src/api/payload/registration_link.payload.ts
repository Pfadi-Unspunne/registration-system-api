import { IsBoolean, IsJWT, IsUUID } from 'class-validator';

export type RegistrationTokenPayload = {
  parentId: string;
  activityId: string;
};

export class GetRegistrationLinkPayload {
  @IsJWT()
  id!: string;
}
export class RegisterParticipandPayload {
  @IsUUID()
  participandId!: string;

  @IsUUID()
  activityId!: string;

  @IsJWT()
  registrationLink!: string;

  @IsBoolean()
  register!: boolean;
}
