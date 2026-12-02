import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { CreateConsultaRemotaDto } from './create-consultas-remota.dto';

export class UpdateConsultaRemotaDto extends PartialType(
  CreateConsultaRemotaDto,
) {
  @IsOptional()
  @IsIn(['pendiente', 'en_revision', 'respondida', 'cerrada'], {
    message: 'Estado de consulta no válido',
  })
  estado?: 'pendiente' | 'en_revision' | 'respondida' | 'cerrada';

  @IsOptional()
  @IsString()
  respuestaTecnica?: string;
}