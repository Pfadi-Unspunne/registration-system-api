import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginPayload {
  @IsString()
  @IsNotEmpty()
  username!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class CreateLoginPayload {
  @IsString()
  @IsNotEmpty()
  token!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(13)
  password!: string;
}
