import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepo: Repository<Usuario>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedAdminUser();
  }

  private async seedAdminUser() {
    const adminEmail = 'admin@revtek.com';

    const existingAdmin = await this.usuariosRepo.findOne({
      where: { email: adminEmail },
    });

    if (!existingAdmin) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash('Admin1234', saltRounds);

      const adminUser = this.usuariosRepo.create({
        nombre: 'Administrador',
        email: adminEmail,
        password: hashedPassword,
        rol: 'admin',
        activo: true,
      });

      await this.usuariosRepo.save(adminUser);
    }
  }

  async create(createUsuarioDto: CreateUsuarioDto) {
    const existe = await this.usuariosRepo.findOne({
      where: { email: createUsuarioDto.email.toLowerCase().trim() },
      withDeleted: true,
    });

    if (existe) {
      throw new ConflictException('Ya existe un usuario con ese correo');
    }

    const passwordHash = await bcrypt.hash(createUsuarioDto.password, 10);

    const nuevo = this.usuariosRepo.create({
      nombre: createUsuarioDto.nombre.trim(),
      email: createUsuarioDto.email.toLowerCase().trim(),
      password: passwordHash,
      rol: createUsuarioDto.rol ?? 'cliente',
      activo: true,
    });

    const guardado = await this.usuariosRepo.save(nuevo);
    const { password, ...sinPassword } = guardado;
    return sinPassword;
  }

  async findAll() {
    return await this.usuariosRepo.find({
      where: { activo: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const usuario = await this.usuariosRepo.findOne({
      where: { id, activo: true },
    });

    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return usuario;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const usuario = await this.findOne(id);

    if (updateUsuarioDto.email) {
      const emailNormalizado = updateUsuarioDto.email.toLowerCase().trim();
      const duplicado = await this.usuariosRepo.findOne({
        where: { email: emailNormalizado },
        withDeleted: true,
      });

      if (duplicado && duplicado.id !== id) {
        throw new ConflictException('Ese correo ya está en uso');
      }
      usuario.email = emailNormalizado;
    }

    if (updateUsuarioDto.nombre) {
      usuario.nombre = updateUsuarioDto.nombre.trim();
    }

    if (updateUsuarioDto.rol) {
      usuario.rol = updateUsuarioDto.rol;
    }

    if (updateUsuarioDto.password) {
      usuario.password = await bcrypt.hash(updateUsuarioDto.password, 10);
    }

    const actualizado = await this.usuariosRepo.save(usuario);
    const { password, ...sinPassword } = actualizado;
    return sinPassword;
  }

  async remove(id: number) {
    const usuario = await this.findOne(id);
    usuario.activo = false;
    await this.usuariosRepo.save(usuario);
    await this.usuariosRepo.softRemove(usuario);
    return { mensaje: `Usuario ${id} dado de baja (eliminación lógica)` };
  }


}