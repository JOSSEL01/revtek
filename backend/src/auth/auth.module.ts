import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { MailService } from './mail.service';
import { CaptchaService } from './captcha.service';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { LogsModule } from '../logs/logs.module';

@Module({
  imports: [TypeOrmModule.forFeature([Usuario]), LogsModule],
  controllers: [AuthController],
  providers: [AuthService, MailService, CaptchaService],
  exports: [MailService, CaptchaService],
})
export class AuthModule {}