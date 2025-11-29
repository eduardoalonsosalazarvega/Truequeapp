import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty()
  full_name: string; // nombre completo

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}
