import { IsNotEmpty, IsString } from 'class-validator';

export class CreateLevelPayload {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
