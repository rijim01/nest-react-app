/* eslint-disable prettier/prettier */
import { Body, Controller, NotFoundException, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { UserDto } from './dto/user.dto';
import { RequestTokenDto } from './dto/requestToken.dto';
import { OTPType } from 'src/otp/type/otpType';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiBadRequestResponse, ApiBody } from '@nestjs/swagger';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user & send OTP to email' })
  @ApiCreatedResponse({ description: 'User created successfully and OTP sent to email' })
  @ApiBadRequestResponse({ description: 'Email already exists or validation failed' })
  async register(@Body() userDto: UserDto): Promise<{ message: string }> {
    await this.userService.register(userDto);
    console.log('')
    return { message: 'User created successfully and OTP sent to email' };
  }

  @Post('request-otp')
  @ApiOperation({ summary: 'Request OTP to verify account' })
  @ApiBody({ type: RequestTokenDto })
  @ApiCreatedResponse({ description: 'OTP sent successfully. Please check email' })
  async requestOTP(@Body() dto: RequestTokenDto) {
    const { email } = dto;
    const user = await this.userService.findByEmail(email);

    await this.userService.emailVerification(user, OTPType.OTP);
    return {
      message: 'OTP sent successfully. Please check email'
    };
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Send password reset link to email' })
  @ApiBody({ type: RequestTokenDto })
  @ApiCreatedResponse({ description: 'Password reset link has been sent. Please check your email' })
  async forgotPassword(@Body() forgotDTO: RequestTokenDto) {
    const { email } = forgotDTO;

    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userService.emailVerification(user, OTPType.RESET_LINK);
    return {
      message: 'Password reset link has been sent. Please check your email'
    };
  }
}
