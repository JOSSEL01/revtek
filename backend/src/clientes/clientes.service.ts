import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cliente } from './entities/cliente.entity';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clientesRepo: Repository<Cliente>,
  ) {}

  async create(createClienteDto: CreateClienteDto) {
    const emailNormalizado = createClienteDto.email.toLowerCase().trim();

    const existe = await this.clientesRepo.findOne({
      where: { email: emailNormalizado },
      withDeleted: true,
    });

    if (existe) {
      throw new ConflictException('Ya existe un cliente con ese correo');
    }

    const nuevo = this.clientesRepo.create({
      nombre: createClienteDto.nombre.trim(),
      email: emailNormalizado,
      telefono: createClienteDto.telefono?.trim() ?? null,
      direccion: createClienteDto.direccion?.trim() ?? null,
      activo: true,
    });

    return await this.clientesRepo.save(nuevo);
  }

  async findAll() {
    return await this.clientesRepo.find({
      where: { activo: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const cliente = await this.clientesRepo.findOne({
      where: { id, activo: true },
    });

    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }

    return cliente;
  }

  async update(id: number, updateClienteDto: UpdateClienteDto) {
    const cliente = await this.findOne(id);

    if (updateClienteDto.email) {
      const emailNormalizado = updateClienteDto.email.toLowerCase().trim();
      const duplicado = await this.clientesRepo.findOne({
        where: { email: emailNormalizado },
        withDeleted: true,
      });

      if (duplicado && duplicado.id !== id) {
        throw new ConflictException('Ese correo ya está registrado en otro cliente');
      }
      cliente.email = emailNormalizado;
    }

    if (updateClienteDto.nombre !== undefined) {
      cliente.nombre = updateClienteDto.nombre.trim();
    }

    if (updateClienteDto.telefono !== undefined) {
      cliente.telefono = updateClienteDto.telefono.trim() || null;
    }

    if (updateClienteDto.direccion !== undefined) {
      cliente.direccion = updateClienteDto.direccion.trim() || null;
    }

    return await this.clientesRepo.save(cliente);
  }

  async remove(id: number) {
    const cliente = await this.findOne(id);
    cliente.activo = false;
    await this.clientesRepo.save(cliente);
    await this.clientesRepo.softRemove(cliente);
    return { mensaje: `Cliente ${id} dado de baja (eliminación lógica)` };
  }
}