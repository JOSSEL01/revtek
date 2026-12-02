import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUsuarioDto {
  @IsString({ message: 'El nombre debe ser una cadena' })
  @IsNotEmpty({ message: 'El nombre no puede ir vacío' })
  @MaxLength(100, { message: 'Máximo 100 caracteres' })
  nombre: string;

  @IsEmail({}, { message: 'Correo electrónico no válido' })
  @MaxLength(120)
  email: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      'La contraseña debe incluir al menos una mayúscula, una minúscula y un número',
  })
  password: string;

  @IsOptional()
  @IsIn(['admin', 'tecnico', 'cliente'], {
    message: 'El rol debe ser admin, tecnico o cliente',
  })
  rol?: 'admin' | 'tecnico' | 'cliente';
}