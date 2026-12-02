import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Equipo } from '../../equipos/entities/equipo.entity';

export type EstadoServicio =
  | 'pendiente'
  | 'en_proceso'
  | 'completado'
  | 'cancelado';

@Entity('servicios')
export class Servicio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  titulo: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({
    type: 'enum',
    enum: ['pendiente', 'en_proceso', 'completado', 'cancelado'],
    default: 'pendiente',
  })
  estado: EstadoServicio;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  costo: number;

  @Column({ type: 'int' })
  equipoId: number;

  @ManyToOne(() => Equipo, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'equipoId' })
  equipo: Relation<Equipo>;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}