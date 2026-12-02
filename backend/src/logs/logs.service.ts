import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log, TipoEventoLog } from './entities/log.entity';
import { CreateLogDto } from './dto/create-log.dto';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(Log)
    private readonly logsRepo: Repository<Log>,
  ) {}

  async create(createLogDto: CreateLogDto) {
    const nuevo = this.logsRepo.create({
      usuarioId: createLogDto.usuarioId ?? null,
      usuario: createLogDto.usuario.trim(),
      evento: createLogDto.evento,
      ip: createLogDto.ip.trim(),
      browser: createLogDto.browser.trim(),
    });

    return await this.logsRepo.save(nuevo);
  }

  async registrarEvento(params: {
    usuarioId?: number | null;
    usuario: string;
    evento: TipoEventoLog;
    ip: string;
    browser: string;
  }) {
    const nuevo = this.logsRepo.create({
      usuarioId: params.usuarioId ?? null,
      usuario: params.usuario,
      evento: params.evento,
      ip: params.ip,
      browser: params.browser,
    });

    return await this.logsRepo.save(nuevo);
  }

  async findAll() {
    return await this.logsRepo.find({
      order: { fechaHora: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const log = await this.logsRepo.findOne({ where: { id } });
    if (!log) {
      throw new NotFoundException(`Log con ID ${id} no encontrado`);
    }
    return log;
  }
}