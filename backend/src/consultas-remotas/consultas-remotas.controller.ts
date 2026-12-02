import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ConsultasRemotasService } from './consultas-remotas.service';
import { CreateConsultaRemotaDto } from './dto/create-consultas-remota.dto';
import { UpdateConsultaRemotaDto } from './dto/update-consultas-remota.dto';
import type {
  EstadoConsulta,
  OrigenConsulta,
} from './entities/consultas-remota.entity';

@Controller('consultas-remotas')
export class ConsultasRemotasController {
  constructor(
    private readonly consultasRemotasService: ConsultasRemotasService,
  ) {}

  @Post()
  create(@Body() createConsultaRemotaDto: CreateConsultaRemotaDto) {
    return this.consultasRemotasService.create(createConsultaRemotaDto);
  }

  @Get()
  findAll(
    @Query('origen') origen?: OrigenConsulta,
    @Query('estado') estado?: EstadoConsulta,
  ) {
    return this.consultasRemotasService.findAll({ origen, estado });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.consultasRemotasService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateConsultaRemotaDto: UpdateConsultaRemotaDto,
  ) {
    return this.consultasRemotasService.update(id, updateConsultaRemotaDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.consultasRemotasService.remove(id);
  }
}