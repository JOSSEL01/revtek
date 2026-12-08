import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AiAgentService } from './ai-agent.service';

@ApiTags('Agente Inteligente')
@Controller('ai-agent')
export class AiAgentController {
  constructor(private readonly aiAgentService: AiAgentService) {}

  @Post('chat')
  @ApiOperation({ summary: 'Enviar consulta al agente inteligente Revtek AI' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        mensaje: {
          type: 'string',
          example: '¿Qué reviso si una laptop se apaga a los 5 minutos de encender?',
        },
      },
      required: ['mensaje'],
    },
  })
  async chat(@Body('mensaje') mensaje: string) {
    return this.aiAgentService.chat(mensaje);
  }
}