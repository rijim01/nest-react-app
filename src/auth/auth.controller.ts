/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { loginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Authenticate user and return access token' })
  @ApiBody({ type: loginDto })
  @ApiResponse({ status: 200, description: 'Returns access token and user info' })
  async login(@Body() dto: loginDto) {
    return this.authService.login(dto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password with token from email (reset link)' })
  @ApiBody({ schema: {
    type: 'object',
    properties: {
      token: { type: 'string', example: 'reset-token-from-email' },
      password: { type: 'string', example: 'newPassword123' }
    }
  }})
  async resetPassword(
    @Body() { token, password }: { token: string; password: string }
  ) {
    return this.authService.resetPassword(token, password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current user profile (authenticated)' })
  @ApiResponse({ status: 200, description: 'Returns current user profile info' })
  getProfile(@Req() request) {
    return {
      message: 'Welcome to your profile',
      user: request.user.email,
    };
  }
}
