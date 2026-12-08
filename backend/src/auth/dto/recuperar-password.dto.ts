import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class SolicitarRecuperacionDto {
  @IsEmail({}, { message: 'Correo electrónico no válido' })
  email: string;
}

export class RecuperarPasswordDto {
  @IsString({ message: 'El token debe ser una cadena' })
  @IsNotEmpty({ message: 'El token es obligatorio' })
  token: string;

  @IsString()
  @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      'La nueva contraseña debe incluir al menos una mayúscula, una minúscula y un número',
  })
  nuevaPassword: string;
}