import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateParentPayload {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsEmail()
  email!: string;
}
