import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Equipo } from '../equipos/entities/equipo.entity';
import { Servicio } from '../servicios/entities/servicio.entity';
import { ConsultaRemota } from '../consultas-remotas/entities/consultas-remota.entity';
import { Log } from '../logs/entities/log.entity';

@Injectable()
export class EstadisticasReportesService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepo: Repository<Usuario>,
    @InjectRepository(Cliente)
    private readonly clientesRepo: Repository<Cliente>,
    @InjectRepository(Equipo)
    private readonly equiposRepo: Repository<Equipo>,
    @InjectRepository(Servicio)
    private readonly serviciosRepo: Repository<Servicio>,
    @InjectRepository(ConsultaRemota)
    private readonly consultasRepo: Repository<ConsultaRemota>,
    @InjectRepository(Log)
    private readonly logsRepo: Repository<Log>,
  ) {}

  async obtenerResumen() {
    const [
      totalUsuarios,
      totalClientes,
      totalEquipos,
      servicios,
      consultas,
      ultimosLogs,
    ] = await Promise.all([
      this.usuariosRepo.count({ where: { activo: true } }),
      this.clientesRepo.count({ where: { activo: true } }),
      this.equiposRepo.count({ where: { activo: true } }),
      this.serviciosRepo.find({ where: { activo: true } }),
      this.consultasRepo.find({ where: { activo: true } }),
      this.logsRepo.find({
        order: { fechaHora: 'DESC', id: 'DESC' },
        take: 10,
      }),
    ]);

    const serviciosPorEstado = {
      pendiente: 0,
      en_proceso: 0,
      completado: 0,
      cancelado: 0,
    };

    let ingresoTotalEstimado = 0;
    let ingresoCompletado = 0;

    for (const srv of servicios) {
      serviciosPorEstado[srv.estado] =
        (serviciosPorEstado[srv.estado] ?? 0) + 1;
      const monto = Number(srv.costo) || 0;
      ingresoTotalEstimado += monto;
      if (srv.estado === 'completado') {
        ingresoCompletado += monto;
      }
    }

    const consultasPorEstado = {
      pendiente: 0,
      en_revision: 0,
      respondida: 0,
      cerrada: 0,
    };

    const consultasPorOrigen = {
      landing: 0,
      portal: 0,
    };

    for (const c of consultas) {
      consultasPorEstado[c.estado] = (consultasPorEstado[c.estado] ?? 0) + 1;
      consultasPorOrigen[c.origen] = (consultasPorOrigen[c.origen] ?? 0) + 1;
    }

    return {
      totales: {
        usuarios: totalUsuarios,
        clientes: totalClientes,
        equipos: totalEquipos,
        servicios: servicios.length,
        consultasRemotas: consultas.length,
      },
      finanzas: {
        ingresoTotalEstimado: Number(ingresoTotalEstimado.toFixed(2)),
        ingresoCompletado: Number(ingresoCompletado.toFixed(2)),
      },
      graficos: {
        serviciosPorEstado,
        consultasPorEstado,
        consultasPorOrigen,
      },
      ultimosLogs,
    };
  }

  async generarReporteGeneral() {
    const [resumen, serviciosDetalle, consultasDetalle, clientesDetalle] =
      await Promise.all([
        this.obtenerResumen(),
        this.serviciosRepo.find({
          where: { activo: true },
          relations: { equipo: { cliente: true } },
          order: { id: 'DESC' },
        }),
        this.consultasRepo.find({
          where: { activo: true },
          relations: { cliente: true },
          order: { id: 'DESC' },
        }),
        this.clientesRepo.find({
          where: { activo: true },
          order: { id: 'ASC' },
        }),
      ]);

    return {
      generadoEn: new Date().toISOString(),
      resumen,
      reporte: {
        clientes: clientesDetalle,
        servicios: serviciosDetalle,
        consultasRemotas: consultasDetalle,
      },
    };
  }
}