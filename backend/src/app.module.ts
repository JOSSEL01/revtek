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
import { AiAgentModule } from './ai-agent/ai-agent.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.MYSQLHOST || process.env.DB_HOST || 'localhost',
      port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
      database: process.env.MYSQLDATABASE || process.env.DB_DATABASE || 'revtek_db',
      username: process.env.MYSQLUSER || process.env.DB_USERNAME || 'root',
      password: process.env.MYSQLPASSWORD ?? process.env.DB_PASSWORD ?? '',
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
    AiAgentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}