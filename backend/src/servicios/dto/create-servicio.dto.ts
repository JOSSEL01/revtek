import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateServicioDto {
  @IsString({ message: 'El título debe ser una cadena' })
  @IsNotEmpty({ message: 'El título no puede ir vacío' })
  @MaxLength(120)
  titulo: string;

  @IsString({ message: 'La descripción debe ser una cadena' })
  @IsNotEmpty({ message: 'La descripción no puede ir vacía' })
  descripcion: string;

  @IsOptional()
  @IsIn(['pendiente', 'en_proceso', 'completado', 'cancelado'], {
    message: 'Estado no válido',
  })
  estado?: 'pendiente' | 'en_proceso' | 'completado' | 'cancelado';

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El costo debe ser un número válido con hasta 2 decimales' },
  )
  @Min(0, { message: 'El costo no puede ser negativo' })
  costo?: number;

  @IsInt({ message: 'El equipoId debe ser un número entero' })
  @Min(1, { message: 'El equipoId debe ser mayor a 0' })
  equipoId: number;
}