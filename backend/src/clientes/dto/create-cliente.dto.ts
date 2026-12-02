import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateClienteDto {
  @IsString({ message: 'El nombre debe ser una cadena' })
  @IsNotEmpty({ message: 'El nombre no puede ir vacío' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  nombre: string;

  @IsEmail({}, { message: 'Correo electrónico no válido' })
  @MaxLength(120)
  email: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser una cadena' })
  @MaxLength(30)
  telefono?: string;

  @IsOptional()
  @IsString({ message: 'La dirección debe ser una cadena' })
  @MaxLength(200)
  direccion?: string;
}