import { Controller, Post, Body, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import {
  RecuperarPasswordDto,
  SolicitarRecuperacionDto,
} from './dto/recuperar-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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

  @Post('login')
  login(@Body() loginDto: LoginDto, @Req() req: Request) {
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
}