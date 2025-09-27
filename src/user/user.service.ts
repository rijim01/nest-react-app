/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { EmailService } from 'src/email/email.service';
import { UserDto } from './dto/user.dto';
import * as bcrypt from 'bcrypt';
import { OtpService } from 'src/otp/otp.service';
import { OTPType } from 'src/otp/type/otpType';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class UserService {

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly otpService: OtpService,
    private readonly configService: ConfigService
  ){}

  async register(dto: UserDto): Promise<void> {
    const {email,password} = dto;

    const existiingUser = await this.userRepository.findOne({
      where: {email}
    });

    if(existiingUser) {
      throw new BadRequestException({message: 'Email already exists'});
    }

    const hashedPassword = await bcrypt.hash(password,10);

    const newUser = this.userRepository.create({
      email,
      password: hashedPassword
    });
    await this.userRepository.save(newUser)
    const otp = await this.otpService.generateToken(newUser,OTPType.OTP)

    const emailDto = {
      recipients: [email],
      subject: "OTP for varification",
      html: `Your OTP code is: <strong>${otp}</strong>.<br/> Provide this otp to verify your accout`,
    };

    return await this.emailService.sendEmail(emailDto)
  }

  async emailVerification(user: User,otpType: OTPType) {
    const token = await this.otpService.generateToken(user,otpType);

    if(otpType === OTPType.OTP) {
      const emailDto = {
        recipients: [user.email],
        subject: 'OTP for verification',
        html: `Your otp code is: <strong>${token}</strong>.</br> Provide this otp to verify your account`
      }

      return await this.emailService.sendEmail(emailDto)
    }else if(otpType === OTPType.RESET_LINK) {
      const resetLink = `${this.configService.get('RESET_PASSWORD_URL')}?token=${token}`;

      const emailDto = {
        recipients: [user.email],
        subject: 'OTP for verification',
        html: `Click the given link to reset your password:
        <a href="${resetLink}">Reset Password</a>`,
      };

      return await this.emailService.sendEmail(emailDto);
    }
  }

    async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if(!user) {
      throw new BadRequestException('User not found')
    }
    return user;
  }
}
