/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OTP } from './entities/otp.entity';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [TypeOrmModule.forFeature([OTP]),JwtModule],
  providers: [OtpService],
  exports: [OtpService]
})
export class OtpModule {}
