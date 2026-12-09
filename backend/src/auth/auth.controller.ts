import { Controller, Get, Post, Body, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { MailService } from './mail.service';
import { CaptchaService } from './captcha.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import {
  RecuperarPasswordDto,
  SolicitarRecuperacionDto,
} from './dto/recuperar-password.dto';
import { CrearSolicitudRemotaDto } from './dto/soporte-remoto.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly mailService: MailService,
    private readonly captchaService: CaptchaService,
  ) {}

  private extraerIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || '127.0.0.1';
  }

  private extraerBrowser(req: Request): string {
    const ua = req.headers['user-agent'];
    return typeof ua === 'string' && ua.length > 0 ? ua : 'Desconocido';
  }

  @Get('captcha')
  obtenerCaptcha() {
    return this.captchaService.generarReto();
  }

  @Post('login')
  login(@Body() loginDto: LoginDto, @Req() req: Request) {
    this.captchaService.validarReto(
      loginDto.captchaToken,
      loginDto.captchaRespuesta,
    );

    return this.authService.login(
      loginDto,
      this.extraerIp(req),
      this.extraerBrowser(req),
    );
  }

  @Post('logout')
  logout(@Body() logoutDto: LogoutDto, @Req() req: Request) {
    return this.authService.logout(
      logoutDto,
      this.extraerIp(req),
      this.extraerBrowser(req),
    );
  }

  @Post('recuperar-password')
  solicitarRecuperacion(@Body() dto: SolicitarRecuperacionDto) {
    return this.authService.solicitarRecuperacionPassword(dto);
  }

  @Post('restablecer-password')
  recuperarPassword(@Body() dto: RecuperarPasswordDto) {
    return this.authService.recuperarPassword(dto);
  }

  @Post('soporte-remoto')
  async solicitarSoporteRemoto(@Body() dto: CrearSolicitudRemotaDto) {
    this.captchaService.validarReto(dto.captchaToken, dto.captchaRespuesta);

    await this.mailService.enviarSolicitudSoporteRemoto({
      nombre: dto.nombre.trim(),
      email: dto.email.trim().toLowerCase(),
      paisCiudad: dto.paisCiudad.trim(),
      tipoEquipo: dto.tipoEquipo.trim(),
      detalle: dto.detalle.trim(),
    });

    return {
      mensaje:
        'Tu consulta de soporte remoto fue enviada correctamente. Revisa tu correo para la confirmación.',
    };
  }
}