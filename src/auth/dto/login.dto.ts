/* eslint-disable prettier/prettier */
import { IsEmail, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class loginDto {
  @ApiProperty({ example: 'user@example.com', description: 'Registered email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'your-password', description: 'User password', writeOnly: true })
  @IsString()
  password: string;

  @ApiPropertyOptional({ example: '123456', description: 'OTP (optional if unverified)' })
  @IsOptional()
  @IsString()
  otp?: string;
}
