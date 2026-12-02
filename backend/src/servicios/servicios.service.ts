import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Servicio } from './entities/servicio.entity';
import { Equipo } from '../equipos/entities/equipo.entity';
import { CreateServicioDto } from './dto/create-servicio.dto';
import { UpdateServicioDto } from './dto/update-servicio.dto';

@Injectable()
export class ServiciosService {
  constructor(
    @InjectRepository(Servicio)
    private readonly serviciosRepo: Repository<Servicio>,
    @InjectRepository(Equipo)
    private readonly equiposRepo: Repository<Equipo>,
  ) {}

  private async verificarEquipoActivo(equipoId: number): Promise<Equipo> {
    const equipo = await this.equiposRepo.findOne({
      where: { id: equipoId, activo: true },
      relations: { cliente: true },
    });

    if (!equipo) {
      throw new NotFoundException(
        `Equipo con ID ${equipoId} no encontrado o inactivo`,
      );
    }

    return equipo;
  }

  async create(createServicioDto: CreateServicioDto) {
    const equipo = await this.verificarEquipoActivo(createServicioDto.equipoId);

    const nuevo = this.serviciosRepo.create({
      titulo: createServicioDto.titulo.trim(),
      descripcion: createServicioDto.descripcion.trim(),
      estado: createServicioDto.estado ?? 'pendiente',
      costo: createServicioDto.costo ?? 0,
      equipoId: equipo.id,
      equipo,
      activo: true,
    });

    return await this.serviciosRepo.save(nuevo);
  }

  async findAll() {
    return await this.serviciosRepo.find({
      where: { activo: true },
      relations: { equipo: { cliente: true } },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const servicio = await this.serviciosRepo.findOne({
      where: { id, activo: true },
      relations: { equipo: { cliente: true } },
    });

    if (!servicio) {
      throw new NotFoundException(`Servicio con ID ${id} no encontrado`);
    }

    return servicio;
  }

  async update(id: number, updateServicioDto: UpdateServicioDto) {
    const servicio = await this.findOne(id);

    if (updateServicioDto.equipoId !== undefined) {
      const equipo = await this.verificarEquipoActivo(
        updateServicioDto.equipoId,
      );
      servicio.equipoId = equipo.id;
      servicio.equipo = equipo;
    }

    if (updateServicioDto.titulo !== undefined) {
      servicio.titulo = updateServicioDto.titulo.trim();
    }

    if (updateServicioDto.descripcion !== undefined) {
      servicio.descripcion = updateServicioDto.descripcion.trim();
    }

    if (updateServicioDto.estado !== undefined) {
      servicio.estado = updateServicioDto.estado;
    }

    if (updateServicioDto.costo !== undefined) {
      servicio.costo = updateServicioDto.costo;
    }

    return await this.serviciosRepo.save(servicio);
  }

  async remove(id: number) {
    const servicio = await this.findOne(id);
    servicio.activo = false;
    await this.serviciosRepo.save(servicio);
    await this.serviciosRepo.softRemove(servicio);
    return { mensaje: `Servicio ${id} dado de baja (eliminación lógica)` };
  }
}