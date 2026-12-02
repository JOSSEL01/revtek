import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateEquipoDto {
  @IsString({ message: 'El tipo de equipo debe ser una cadena' })
  @IsNotEmpty({ message: 'El tipo de equipo no puede ir vacío' })
  @MaxLength(80)
  tipo: string;

  @IsString({ message: 'La marca debe ser una cadena' })
  @IsNotEmpty({ message: 'La marca no puede ir vacía' })
  @MaxLength(100)
  marca: string;

  @IsString({ message: 'El modelo debe ser una cadena' })
  @IsNotEmpty({ message: 'El modelo no puede ir vacío' })
  @MaxLength(100)
  modelo: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  numeroSerie?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  observaciones?: string;

  @IsInt({ message: 'El clienteId debe ser un número entero' })
  @Min(1, { message: 'El clienteId debe ser mayor a 0' })
  clienteId: number;
}