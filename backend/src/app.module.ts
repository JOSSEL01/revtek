import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuariosModule } from './usuarios/usuarios.module';
import { LogsModule } from './logs/logs.module';
import { AuthModule } from './auth/auth.module';
import { ClientesModule } from './clientes/clientes.module';
import { EquiposModule } from './equipos/equipos.module';
import { ServiciosModule } from './servicios/servicios.module';
import { ConsultasRemotasModule } from './consultas-remotas/consultas-remotas.module';
import { EstadisticasReportesModule } from './estadisticas-reportes/estadisticas-reportes.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      database: 'revtek_db',
      username: 'root',
      password: '',
      autoLoadEntities: true,
      synchronize: true,
    }),
    UsuariosModule,
    LogsModule,
    AuthModule,
    ClientesModule,
    EquiposModule,
    ServiciosModule,
    ConsultasRemotasModule,
    EstadisticasReportesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}