import { IsNotEmpty, IsString } from 'class-validator';

export class LoginPayload {
  @IsString()
  @IsNotEmpty()
  username!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}
