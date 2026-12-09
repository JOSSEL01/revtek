import { Injectable, InternalServerErrorException } from '@nestjs/common';

export interface SolicitudSoporteRemotoPayload {
  nombre: string;
  email: string;
  paisCiudad: string;
  tipoEquipo: string;
  detalle: string;
}

@Injectable()
export class MailService {
  private escapeHtml(texto: string): string {
    return texto
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private async enviarCorreoBrevo(
    destinatarioEmail: string,
    destinatarioNombre: string,
    asunto: string,
    htmlContent: string,
    replyTo?: { email: string; name?: string },
  ): Promise<void> {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException(
        'BREVO_API_KEY no está configurada en el servidor.',
      );
    }

    const remitenteEmail = process.env.BREVO_SENDER_EMAIL || 'jamamani70@umsa.bo';
    const remitenteNombre = process.env.BREVO_SENDER_NAME || 'Revtek Soporte';

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: remitenteNombre,
          email: remitenteEmail,
        },
        to: [
          {
            email: destinatarioEmail,
            name: destinatarioNombre || 'Usuario Revtek',
          },
        ],
        ...(replyTo ? { replyTo } : {}),
        subject: asunto,
        htmlContent,
      }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new InternalServerErrorException(
        `Error enviando correo con Brevo: ${JSON.stringify(data)}`,
      );
    }
  }

  async enviarEnlaceRecuperacion(
    destinatarioEmail: string,
    destinatarioNombre: string,
    enlaceRecuperacion: string,
  ): Promise<void> {
    const nombreSeguro = this.escapeHtml(destinatarioNombre || 'Usuario');
    const enlaceSeguro = this.escapeHtml(enlaceRecuperacion);

    const htmlContent = `
      <div style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px; border-radius: 8px;">
        <h2 style="color: #2ea043;">&gt;_ Revtek - Recuperación de Contraseña</h2>
        <p>Hola <strong>${nombreSeguro}</strong>,</p>
        <p>Recibimos una solicitud para restablecer tu contraseña. Haz clic en el siguiente botón (válido por 15 minutos):</p>
        <p style="margin: 24px 0;">
          <a href="${enlaceSeguro}" style="background: #238636; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; display: inline-block; font-weight: bold;">
            Restablecer contraseña
          </a>
        </p>
        <p style="font-size: 12px; color: #8b949e;">Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
      </div>
    `;

    await this.enviarCorreoBrevo(
      destinatarioEmail,
      destinatarioNombre,
      'Recuperación de contraseña - Revtek',
      htmlContent,
    );
  }

  async enviarConfirmacionPassword(
    destinatarioEmail: string,
    destinatarioNombre: string,
  ): Promise<void> {
    const nombreSeguro = this.escapeHtml(destinatarioNombre || 'Usuario');

    const htmlContent = `
      <div style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px; border-radius: 8px;">
        <h2 style="color: #2ea043;">&gt;_ Revtek - Contraseña Actualizada</h2>
        <p>Hola <strong>${nombreSeguro}</strong>,</p>
        <p>Tu contraseña de <strong>Revtek</strong> ha sido actualizada correctamente.</p>
        <p style="font-size: 12px; color: #8b949e;">Si tú no realizaste este cambio, contacta de inmediato al administrador del sistema.</p>
      </div>
    `;

    await this.enviarCorreoBrevo(
      destinatarioEmail,
      destinatarioNombre,
      'Contraseña actualizada - Revtek',
      htmlContent,
    );
  }

  async enviarSolicitudSoporteRemoto(
    datos: SolicitudSoporteRemotoPayload,
  ): Promise<void> {
    const correoSoporte = process.env.SOPORTE_EMAIL || 'jamm030197@gmail.com';

    const nombreSeguro = this.escapeHtml(datos.nombre);
    const emailSeguro = this.escapeHtml(datos.email);
    const paisSeguro = this.escapeHtml(datos.paisCiudad);
    const equipoSeguro = this.escapeHtml(datos.tipoEquipo);
    const detalleSeguro = this.escapeHtml(datos.detalle);

    const htmlSoporte = `
      <div style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px; border-radius: 8px;">
        <h2 style="color: #00ff9d;">&gt;_ Revtek - Nueva Solicitud de Soporte Remoto</h2>
        <p><strong>Nombre / Alias:</strong> ${nombreSeguro}</p>
        <p><strong>Correo del solicitante:</strong> ${emailSeguro}</p>
        <p><strong>País / Ciudad:</strong> ${paisSeguro}</p>
        <p><strong>Tipo de equipo:</strong> ${equipoSeguro}</p>
        <p><strong>Detalle del problema o mejora:</strong></p>
        <div style="background: #161b22; padding: 12px; border-radius: 6px; border: 1px solid #30363d; white-space: pre-wrap;">
          ${detalleSeguro}
        </div>
      </div>
    `;

    await this.enviarCorreoBrevo(
      correoSoporte,
      'Soporte Remoto Revtek',
      `[Solicitud Remota] ${datos.paisCiudad} - ${datos.nombre}`,
      htmlSoporte,
      { email: datos.email, name: datos.nombre },
    );

    const htmlConfirmacion = `
      <div style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px; border-radius: 8px;">
        <h2 style="color: #00ff9d;">&gt;_ Revtek - Solicitud Recibida</h2>
        <p>Hola <strong>${nombreSeguro}</strong>,</p>
        <p>Recibimos tu solicitud de soporte remoto para tu equipo (<strong>${equipoSeguro}</strong>) desde <strong>${paisSeguro}</strong>.</p>
        <p>Te responderemos a este correo (<strong>${emailSeguro}</strong>) a la brevedad posible.</p>
      </div>
    `;

    await this.enviarCorreoBrevo(
      datos.email,
      datos.nombre,
      'Confirmación de solicitud de soporte remoto - Revtek',
      htmlConfirmacion,
    );
  }
}