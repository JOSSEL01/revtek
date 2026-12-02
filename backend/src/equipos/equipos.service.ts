import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from './entities/equipo.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { CreateEquipoDto } from './dto/create-equipo.dto';
import { UpdateEquipoDto } from './dto/update-equipo.dto';

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equiposRepo: Repository<Equipo>,
    @InjectRepository(Cliente)
    private readonly clientesRepo: Repository<Cliente>,
  ) {}

  private async verificarClienteActivo(clienteId: number): Promise<Cliente> {
    const cliente = await this.clientesRepo.findOne({
      where: { id: clienteId, activo: true },
    });

    if (!cliente) {
      throw new NotFoundException(
        `Cliente con ID ${clienteId} no encontrado o inactivo`,
      );
    }

    return cliente;
  }

  async create(createEquipoDto: CreateEquipoDto) {
    const cliente = await this.verificarClienteActivo(createEquipoDto.clienteId);

    const nuevo = this.equiposRepo.create({
      tipo: createEquipoDto.tipo.trim(),
      marca: createEquipoDto.marca.trim(),
      modelo: createEquipoDto.modelo.trim(),
      numeroSerie: createEquipoDto.numeroSerie?.trim() ?? null,
      observaciones: createEquipoDto.observaciones?.trim() ?? null,
      clienteId: cliente.id,
      cliente,
      activo: true,
    });

    return await this.equiposRepo.save(nuevo);
  }

  async findAll() {
    return await this.equiposRepo.find({
      where: { activo: true },
      relations: { cliente: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const equipo = await this.equiposRepo.findOne({
      where: { id, activo: true },
      relations: { cliente: true },
    });

    if (!equipo) {
      throw new NotFoundException(`Equipo con ID ${id} no encontrado`);
    }

    return equipo;
  }

  async update(id: number, updateEquipoDto: UpdateEquipoDto) {
    const equipo = await this.findOne(id);

    if (updateEquipoDto.clienteId !== undefined) {
      const cliente = await this.verificarClienteActivo(
        updateEquipoDto.clienteId,
      );
      equipo.clienteId = cliente.id;
      equipo.cliente = cliente;
    }

    if (updateEquipoDto.tipo !== undefined) {
      equipo.tipo = updateEquipoDto.tipo.trim();
    }

    if (updateEquipoDto.marca !== undefined) {
      equipo.marca = updateEquipoDto.marca.trim();
    }

    if (updateEquipoDto.modelo !== undefined) {
      equipo.modelo = updateEquipoDto.modelo.trim();
    }

    if (updateEquipoDto.numeroSerie !== undefined) {
      equipo.numeroSerie = updateEquipoDto.numeroSerie.trim() || null;
    }

    if (updateEquipoDto.observaciones !== undefined) {
      equipo.observaciones = updateEquipoDto.observaciones.trim() || null;
    }

    return await this.equiposRepo.save(equipo);
  }

  async remove(id: number) {
    const equipo = await this.findOne(id);
    equipo.activo = false;
    await this.equiposRepo.save(equipo);
    await this.equiposRepo.softRemove(equipo);
    return { mensaje: `Equipo ${id} dado de baja (eliminación lógica)` };
  }
}