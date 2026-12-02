import { IsEmail, IsOptional, IsString } from 'class-validator';

export class LogoutDto {
  @IsOptional()
  @IsEmail({}, { message: 'Correo electrónico no válido' })
  email?: string;

  @IsOptional()
  @IsString()
  usuario?: string;
}