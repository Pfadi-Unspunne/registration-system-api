import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginPayload } from './login.payload';
import { LoginResponse } from './login.response';

@Controller('login')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post()
  async login(@Body() payload: LoginPayload): Promise<LoginResponse> {
    return this.authService.login(payload.username, payload.password);
  }
}
