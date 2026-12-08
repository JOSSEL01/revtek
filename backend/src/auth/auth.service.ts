import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { LogsService } from '../logs/logs.service';
import { MailService } from './mail.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import {
  RecuperarPasswordDto,
  SolicitarRecuperacionDto,
} from './dto/recuperar-password.dto';

const MAX_INTENTOS = 3;
const MINUTOS_BLOQUEO = 5;
const MINUTOS_TOKEN = 15;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepo: Repository<Usuario>,
    private readonly logsService: LogsService,
    private readonly mailService: MailService,
  ) {}

  async login(loginDto: LoginDto, ip: string, browser: string) {
    const emailNormalizado = loginDto.email.toLowerCase().trim();

    const usuario = await this.usuariosRepo
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('usuario.email = :email', { email: emailNormalizado })
      .andWhere('usuario.activo = :activo', { activo: true })
      .getOne();

    if (!usuario) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const ahora = new Date();
    if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > ahora) {
      const segundosRestantes = Math.ceil(
        (usuario.bloqueadoHasta.getTime() - ahora.getTime()) / 1000,
      );
      throw new ForbiddenException(
        `Cuenta bloqueada temporalmente por intentos fallidos. Intenta en ${segundosRestantes} segundos`,
      );
    }

    const passwordValida = await bcrypt.compare(
      loginDto.password,
      usuario.password,
    );

    if (!passwordValida) {
      usuario.intentosFallidos += 1;

      if (usuario.intentosFallidos >= MAX_INTENTOS) {
        usuario.bloqueadoHasta = new Date(
          Date.now() + MINUTOS_BLOQUEO * 60 * 1000,
        );
        usuario.intentosFallidos = 0;
        await this.usuariosRepo.save(usuario);
        throw new ForbiddenException(
          `Has superado los ${MAX_INTENTOS} intentos. Cuenta bloqueada por ${MINUTOS_BLOQUEO} minutos`,
        );
      }

      await this.usuariosRepo.save(usuario);
      const restantes = MAX_INTENTOS - usuario.intentosFallidos;
      throw new UnauthorizedException(
        `Contraseña incorrecta. Te quedan ${restantes} intento(s)`,
      );
    }

    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    await this.usuariosRepo.save(usuario);

    await this.logsService.registrarEvento({
      usuarioId: usuario.id,
      usuario: usuario.email,
      evento: 'ingreso',
      ip,
      browser,
    });

    const { password, ...usuarioSeguro } = usuario;
    return {
      mensaje: 'Ingreso exitoso',
      usuario: usuarioSeguro,
    };
  }

  async logout(logoutDto: LogoutDto, ip: string, browser: string) {
    const identificador = (logoutDto.email || logoutDto.usuario || 'anonimo')
      .toLowerCase()
      .trim();

    let usuarioId: number | null = null;
    if (logoutDto.email) {
      const encontrado = await this.usuariosRepo.findOne({
        where: { email: logoutDto.email.toLowerCase().trim(), activo: true },
      });
      if (encontrado) {
        usuarioId = encontrado.id;
      }
    }

    await this.logsService.registrarEvento({
      usuarioId,
      usuario: identificador,
      evento: 'salida',
      ip,
      browser,
    });

    return {
      mensaje: 'Salida registrada correctamente',
      usuario: identificador,
    };
  }

  async solicitarRecuperacionPassword(dto: SolicitarRecuperacionDto) {
    const emailNormalizado = dto.email.toLowerCase().trim();

    const usuario = await this.usuariosRepo.findOne({
      where: { email: emailNormalizado, activo: true },
    });

    if (!usuario) {
      throw new NotFoundException('No existe un usuario activo con ese correo');
    }

    const token = crypto.randomBytes(32).toString('hex');
    usuario.resetToken = token;
    usuario.resetTokenExpires = new Date(Date.now() + MINUTOS_TOKEN * 60 * 1000);
    await this.usuariosRepo.save(usuario);

    const frontendUrl = (
      process.env.FRONTEND_URL || 'http://localhost:5173'
    ).replace(/\/+$/, '');
    const enlace = `${frontendUrl}/reset-password?token=${token}`;

    await this.mailService.enviarEnlaceRecuperacion(
      usuario.email,
      usuario.nombre || 'Usuario Revtek',
      enlace,
    );

    return {
      mensaje: 'Se envió un enlace de recuperación a tu correo electrónico',
      email: usuario.email,
    };
  }

  async recuperarPassword(dto: RecuperarPasswordDto) {
    const usuario = await this.usuariosRepo
      .createQueryBuilder('usuario')
      .addSelect('usuario.resetToken')
      .where('usuario.resetToken = :token', { token: dto.token })
      .andWhere('usuario.activo = :activo', { activo: true })
      .getOne();

    if (
      !usuario ||
      !usuario.resetTokenExpires ||
      usuario.resetTokenExpires < new Date()
    ) {
      throw new BadRequestException(
        'El enlace de recuperación es inválido o ha expirado',
      );
    }

    usuario.password = await bcrypt.hash(dto.nuevaPassword, 10);
    usuario.resetToken = null;
    usuario.resetTokenExpires = null;
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;

    await this.usuariosRepo.save(usuario);

    await this.mailService.enviarConfirmacionPassword(
      usuario.email,
      usuario.nombre || 'Usuario Revtek',
    );

    return {
      mensaje: 'Contraseña actualizada correctamente',
    };
  }
}