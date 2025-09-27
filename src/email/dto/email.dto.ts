/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import { IsEmail, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class sendEmailDto {
  @ApiProperty({
    description: "Recipients email list",
    example: ["test1@example.com", "test2@example.com"],
    isArray: true,
    type: String,
  })
  @IsEmail({}, { each: true })
  recipients: string[];

  @ApiProperty({
    description: "Subject of the email",
    example: "Welcome to our service!",
  })
  @IsString()
  subject: string;

  @ApiProperty({
    description: "HTML content of the email",
    example: "<h1>Hello User</h1><p>This is a test email</p>",
  })
  @IsString()
  html: string;

  @ApiPropertyOptional({
    description: "Plain text version of the email (optional)",
    example: "Hello User, This is a test email",
  })
  @IsOptional()
  @IsString()
  text?: string;
}
