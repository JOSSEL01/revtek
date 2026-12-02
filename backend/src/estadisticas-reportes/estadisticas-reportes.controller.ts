import { Controller, Get } from '@nestjs/common';
import { EstadisticasReportesService } from './estadisticas-reportes.service';

@Controller('estadisticas-reportes')
export class EstadisticasReportesController {
  constructor(
    private readonly estadisticasReportesService: EstadisticasReportesService,
  ) {}

  @Get('resumen')
  obtenerResumen() {
    return this.estadisticasReportesService.obtenerResumen();
  }

  @Get('reporte')
  generarReporte() {
    return this.estadisticasReportesService.generarReporteGeneral();
  }
}