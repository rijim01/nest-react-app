/* eslint-disable prettier/prettier */
import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty({
    description: 'User email (unique)',
    example: 'user@example.com',
  })
  @IsString()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Password for user. writeOnly: true hides it in responses',
    example: 'Secur3P@ssw0rd',
    writeOnly: true,
  })
  @IsString()
  password: string;
}
