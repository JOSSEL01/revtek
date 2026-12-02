import { PartialType } from '@nestjs/mapped-types';
import { CreateEstadisticasReporteDto } from './create-estadisticas-reporte.dto';

export class UpdateEstadisticasReporteDto extends PartialType(CreateEstadisticasReporteDto) {}
