import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateConsultaRemotaDto {
  @IsString({ message: 'El nombre debe ser una cadena' })
  @IsNotEmpty({ message: 'El nombre no puede ir vacío' })
  @MaxLength(120)
  nombre: string;

  @IsEmail({}, { message: 'Correo electrónico no válido' })
  @MaxLength(120)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  telefono?: string;

  @IsOptional()
  @IsIn(['landing', 'portal'], {
    message: 'El origen debe ser landing o portal',
  })
  origen?: 'landing' | 'portal';

  @IsString({ message: 'El asunto debe ser una cadena' })
  @IsNotEmpty({ message: 'El asunto no puede ir vacío' })
  @MaxLength(150)
  asunto: string;

  @IsString({ message: 'El mensaje debe ser una cadena' })
  @IsNotEmpty({ message: 'El mensaje no puede ir vacío' })
  mensaje: string;

  @IsOptional()
  @IsInt({ message: 'El clienteId debe ser un número entero' })
  @Min(1)
  clienteId?: number;
}