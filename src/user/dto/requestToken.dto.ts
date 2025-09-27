/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class RequestTokenDto {
  @ApiProperty({
    description: 'User email to send OTP or reset link',
    example: 'user@example.com',
  })
  @IsString()
  @IsEmail()
  email: string;
}