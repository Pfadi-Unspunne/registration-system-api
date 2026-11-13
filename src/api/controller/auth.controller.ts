import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from 'src/api/service/auth.service';
import { LoginPayload } from 'src/api/payload/login.payload';
import { LoginResponse } from 'src/api/response/login.response';

@Controller('login')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post()
  async login(@Body() payload: LoginPayload): Promise<LoginResponse> {
    return this.authService.login(payload.username, payload.password);
  }
}
