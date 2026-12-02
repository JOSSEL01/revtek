import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstadisticasReportesService } from './estadisticas-reportes.service';
import { EstadisticasReportesController } from './estadisticas-reportes.controller';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Equipo } from '../equipos/entities/equipo.entity';
import { Servicio } from '../servicios/entities/servicio.entity';
import { ConsultaRemota } from '../consultas-remotas/entities/consultas-remota.entity';
import { Log } from '../logs/entities/log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Usuario,
      Cliente,
      Equipo,
      Servicio,
      ConsultaRemota,
      Log,
    ]),
  ],
  controllers: [EstadisticasReportesController],
  providers: [EstadisticasReportesService],
})
export class EstadisticasReportesModule {}