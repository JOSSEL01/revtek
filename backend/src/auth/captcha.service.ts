import { BadRequestException, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

interface CaptchaPayload {
  ans: string;
  exp: number;
  nonce: string;
}

@Injectable()
export class CaptchaService {
  private readonly usedNonces = new Map<string, number>();

  private getSecret(): string {
    return (
      process.env.CAPTCHA_SECRET ||
      process.env.JWT_SECRET ||
      'revtek-captcha-hmac-secret-2026'
    );
  }

  private sign(data: string): string {
    return crypto
      .createHmac('sha256', this.getSecret())
      .update(data)
      .digest('base64url');
  }

  private cleanupExpiredNonces(): void {
    const now = Date.now();
    for (const [nonce, exp] of this.usedNonces.entries()) {
      if (exp <= now) {
        this.usedNonces.delete(nonce);
      }
    }
  }

  generarReto() {
    this.cleanupExpiredNonces();

    const tipo = crypto.randomInt(0, 3);
    let pregunta = '';
    let respuesta = 0;

    if (tipo === 0) {
      const a = crypto.randomInt(4, 19);
      const b = crypto.randomInt(3, 15);
      pregunta = `${a} + ${b} = ?`;
      respuesta = a + b;
    } else if (tipo === 1) {
      const a = crypto.randomInt(12, 29);
      const b = crypto.randomInt(2, 11);
      pregunta = `${a} - ${b} = ?`;
      respuesta = a - b;
    } else {
      const a = crypto.randomInt(2, 9);
      const b = crypto.randomInt(2, 8);
      pregunta = `${a} × ${b} = ?`;
      respuesta = a * b;
    }

    const payload: CaptchaPayload = {
      ans: String(respuesta),
      exp: Date.now() + 3 * 60 * 1000,
      nonce: crypto.randomBytes(12).toString('hex'),
    };

    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = this.sign(encoded);

    return {
      pregunta,
      captchaToken: `${encoded}.${signature}`,
    };
  }

  validarReto(captchaToken?: string, captchaRespuesta?: string): void {
    if (!captchaToken || !captchaRespuesta || !captchaRespuesta.trim()) {
      throw new BadRequestException('Debes completar la verificación CAPTCHA.');
    }

    const parts = captchaToken.split('.');
    if (parts.length !== 2) {
      throw new BadRequestException('Token de CAPTCHA inválido.');
    }

    const [encoded, signature] = parts;
    const expectedSignature = this.sign(encoded);

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSignature);
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      throw new BadRequestException('Firma de CAPTCHA inválida.');
    }

    let payload: CaptchaPayload;
    try {
      payload = JSON.parse(
        Buffer.from(encoded, 'base64url').toString('utf8'),
      ) as CaptchaPayload;
    } catch {
      throw new BadRequestException('CAPTCHA corrupto.');
    }

    if (Date.now() > payload.exp) {
      throw new BadRequestException(
        'El CAPTCHA ha expirado. Genera uno nuevo.',
      );
    }

    if (this.usedNonces.has(payload.nonce)) {
      throw new BadRequestException(
        'Este CAPTCHA ya fue utilizado. Genera uno nuevo.',
      );
    }

    if (captchaRespuesta.trim() !== payload.ans) {
      this.usedNonces.set(payload.nonce, payload.exp);
      throw new BadRequestException('El resultado del CAPTCHA es incorrecto.');
    }

    this.usedNonces.set(payload.nonce, payload.exp);
  }
}