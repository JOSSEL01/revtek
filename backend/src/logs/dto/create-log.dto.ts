import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateLogDto {
  @IsOptional()
  @IsInt({ message: 'El usuarioId debe ser un número entero' })
  usuarioId?: number;

  @IsString({ message: 'El usuario debe ser una cadena' })
  @IsNotEmpty({ message: 'El usuario no puede ir vacío' })
  @MaxLength(120)
  usuario: string;

  @IsIn(['ingreso', 'salida'], {
    message: 'El evento debe ser ingreso o salida',
  })
  evento: 'ingreso' | 'salida';

  @IsString({ message: 'La IP debe ser una cadena' })
  @IsNotEmpty({ message: 'La IP no puede ir vacía' })
  @MaxLength(60)
  ip: string;

  @IsString({ message: 'El browser debe ser una cadena' })
  @IsNotEmpty({ message: 'El browser no puede ir vacío' })
  @MaxLength(255)
  browser: string;
}