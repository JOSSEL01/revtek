import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsultasRemotasService } from './consultas-remotas.service';
import { ConsultasRemotasController } from './consultas-remotas.controller';
import { ConsultaRemota } from './entities/consultas-remota.entity';
import { Cliente } from '../clientes/entities/cliente.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ConsultaRemota, Cliente])],
  controllers: [ConsultasRemotasController],
  providers: [ConsultasRemotasService],
  exports: [ConsultasRemotasService],
})
export class ConsultasRemotasModule {}