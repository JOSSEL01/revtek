import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CrearSolicitudRemotaDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre o alias es obligatorio' })
  @MaxLength(100)
  nombre: string;

  @IsEmail({}, { message: 'Ingresa un correo electrónico válido' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'El país o ciudad es obligatorio' })
  @MaxLength(100)
  paisCiudad: string;

  @IsString()
  @IsNotEmpty({ message: 'El tipo de equipo es obligatorio' })
  @MaxLength(60)
  tipoEquipo: string;

  @IsString()
  @IsNotEmpty({ message: 'Describe brevemente el problema o mejora' })
  @MaxLength(1500)
  detalle: string;

  @IsString({ message: 'El token CAPTCHA debe ser una cadena' })
  @IsNotEmpty({ message: 'El token CAPTCHA es obligatorio' })
  captchaToken: string;

  @IsString({ message: 'La respuesta CAPTCHA debe ser una cadena' })
  @IsNotEmpty({ message: 'La respuesta CAPTCHA es obligatoria' })
  captchaRespuesta: string;
}