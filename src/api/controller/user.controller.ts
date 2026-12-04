import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from 'src/api/service/auth.service';
import { CreateLoginPayload } from '../payload/login.payload';

@Controller('user')
export class UserController {
  constructor(private readonly authService: AuthService) { }

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async createLogin(@Body() payload: CreateLoginPayload): Promise<void> {
    await this.authService.createLogin(payload.token, payload.password);
  }
}
