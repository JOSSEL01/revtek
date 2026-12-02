import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConsultaRemota,
  EstadoConsulta,
  OrigenConsulta,
} from './entities/consultas-remota.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { CreateConsultaRemotaDto } from './dto/create-consultas-remota.dto';
import { UpdateConsultaRemotaDto } from './dto/update-consultas-remota.dto';

@Injectable()
export class ConsultasRemotasService {
  constructor(
    @InjectRepository(ConsultaRemota)
    private readonly consultasRepo: Repository<ConsultaRemota>,
    @InjectRepository(Cliente)
    private readonly clientesRepo: Repository<Cliente>,
  ) {}

  async create(dto: CreateConsultaRemotaDto) {
    let cliente: Cliente | null = null;
    let clienteId: number | null = null;

    if (dto.clienteId !== undefined) {
      cliente = await this.clientesRepo.findOne({
        where: { id: dto.clienteId, activo: true },
      });
      if (!cliente) {
        throw new NotFoundException(
          `Cliente con ID ${dto.clienteId} no encontrado o inactivo`,
        );
      }
      clienteId = cliente.id;
    }

    const nueva = this.consultasRepo.create({
      nombre: dto.nombre.trim(),
      email: dto.email.toLowerCase().trim(),
      telefono: dto.telefono?.trim() ?? null,
      origen: dto.origen ?? 'landing',
      asunto: dto.asunto.trim(),
      mensaje: dto.mensaje.trim(),
      estado: 'pendiente',
      respuestaTecnica: null,
      clienteId,
      cliente,
      activo: true,
    });

    return await this.consultasRepo.save(nueva);
  }

  async findAll(filtros?: {
    origen?: OrigenConsulta;
    estado?: EstadoConsulta;
  }) {
    const where: Record<string, unknown> = { activo: true };
    if (filtros?.origen) {
      where.origen = filtros.origen;
    }
    if (filtros?.estado) {
      where.estado = filtros.estado;
    }

    return await this.consultasRepo.find({
      where,
      relations: { cliente: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const consulta = await this.consultasRepo.findOne({
      where: { id, activo: true },
      relations: { cliente: true },
    });

    if (!consulta) {
      throw new NotFoundException(`Consulta remota con ID ${id} no encontrada`);
    }

    return consulta;
  }

  async update(id: number, dto: UpdateConsultaRemotaDto) {
    const consulta = await this.findOne(id);

    if (dto.clienteId !== undefined) {
      const cliente = await this.clientesRepo.findOne({
        where: { id: dto.clienteId, activo: true },
      });
      if (!cliente) {
        throw new NotFoundException(
          `Cliente con ID ${dto.clienteId} no encontrado o inactivo`,
        );
      }
      consulta.clienteId = cliente.id;
      consulta.cliente = cliente;
    }

    if (dto.nombre !== undefined) consulta.nombre = dto.nombre.trim();
    if (dto.email !== undefined)
      consulta.email = dto.email.toLowerCase().trim();
    if (dto.telefono !== undefined)
      consulta.telefono = dto.telefono.trim() || null;
    if (dto.origen !== undefined) consulta.origen = dto.origen;
    if (dto.asunto !== undefined) consulta.asunto = dto.asunto.trim();
    if (dto.mensaje !== undefined) consulta.mensaje = dto.mensaje.trim();
    if (dto.estado !== undefined) consulta.estado = dto.estado;
    if (dto.respuestaTecnica !== undefined)
      consulta.respuestaTecnica = dto.respuestaTecnica.trim() || null;

    return await this.consultasRepo.save(consulta);
  }

  async remove(id: number) {
    const consulta = await this.findOne(id);
    consulta.activo = false;
    await this.consultasRepo.save(consulta);
    await this.consultasRepo.softRemove(consulta);
    return {
      mensaje: `Consulta remota ${id} dada de baja (eliminación lógica)`,
    };
  }
}