import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class RecuperarPasswordDto {
  @IsEmail({}, { message: 'Correo electrónico no válido' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      'La nueva contraseña debe incluir al menos una mayúscula, una minúscula y un número',
  })
  nuevaPassword: string;
}