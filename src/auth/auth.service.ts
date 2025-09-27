/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { OtpService } from 'src/otp/otp.service';
import { User } from 'src/user/entities/user.entity';
import { Repository } from 'typeorm';
import { loginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';


@Injectable()
export class AuthService {
 constructor(
  @InjectRepository(User)
  private readonly userRepository: Repository<User>,
  private jwtService: JwtService,
  private readonly otpService: OtpService
 ) {}

 async login(dto: loginDto) {
  try {
    const {email,password,otp} = dto;
    const user = await this.userRepository.findOne({where: {email}});
    if(!user) {
      throw new UnauthorizedException('Email does not exist');
    }
    const passwordMatched = await bcrypt.compare(password,user.password);

    if(!passwordMatched) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if(user.accountStatus === 'unverified') {
      if(!otp) {
        return {
          message: 'Your account is not verified. Please provide your otp to verify.'
        };
      } else {
        await this.verifyToken(user.id,otp)
      }
    }

    const payload = {
      id: user.id,
      email: user.email
    };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      userId: user.id,
      email: user.email
    }
  } catch (error) {
      //handle unexpected error
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Login failed');
    }
 }

 async verifyToken(userId: number, token: string) {
  await this.otpService.validateOTP(userId,token);

  const user = await this.userRepository.findOne({
    where: {id: userId}
  });

  if(!user) {
    throw new UnauthorizedException('User not found');
  }

  user.accountStatus = 'verified';
  return await this.userRepository.save(user);
 }

 async resetPassword(token: string, newPassword: string): Promise<string> {
  const userId = await this.otpService.validateResetPassword(token);

  const user = await this.userRepository.findOne({
    where: {id: userId}
  });
  if(!user) {
    throw new BadRequestException('User not found');
  }

  user.password = await bcrypt.hash(newPassword,10);
  await this.userRepository.save(user);
  return 'Password reset successfully'
 }
}
