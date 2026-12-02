import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export type TipoEventoLog = 'ingreso' | 'salida';

@Entity('logs')
export class Log {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  usuarioId: number | null;

  @Column({ length: 120 })
  usuario: string;

  @Column({
    type: 'enum',
    enum: ['ingreso', 'salida'],
  })
  evento: TipoEventoLog;

  @Column({ length: 60 })
  ip: string;

  @Column({ length: 255 })
  browser: string;

  @CreateDateColumn()
  fechaHora: Date;
}