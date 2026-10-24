import { IsEmail, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateLeaderPayload {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsString()
  @IsNotEmpty()
  scoutsName!: string;

  @IsEmail()
  email!: string;

  @IsUUID()
  LevelId!: string;
}
