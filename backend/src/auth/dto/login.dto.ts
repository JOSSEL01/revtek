import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Correo electrónico no válido' })
  email: string;

  @IsString({ message: 'La contraseña debe ser una cadena' })
  @IsNotEmpty({ message: 'La contraseña no puede ir vacía' })
  password: string;

  @IsString({ message: 'El token CAPTCHA debe ser una cadena' })
  @IsNotEmpty({ message: 'El token CAPTCHA es obligatorio' })
  captchaToken: string;

  @IsString({ message: 'La respuesta CAPTCHA debe ser una cadena' })
  @IsNotEmpty({ message: 'La respuesta CAPTCHA es obligatoria' })
  captchaRespuesta: string;
}
