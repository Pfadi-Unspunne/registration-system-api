import {
  IsBoolean,
  IsJWT,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export type RegistrationTokenPayload = {
  parentId: string;
  activityId: string;
};

export class GetRegistrationLinkPayload {
  @IsJWT()
  token!: string;
}
export class RegisterParticipandPayload {
  @IsUUID()
  participandId!: string;

  @IsUUID()
  activityId!: string;

  @IsJWT()
  registrationToken!: string;

  @IsBoolean()
  register!: boolean;

  @IsString()
  @IsOptional()
  comment!: string;
}
