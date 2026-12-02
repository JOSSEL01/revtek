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
import { Cliente } from '../../clientes/entities/cliente.entity';

export type OrigenConsulta = 'landing' | 'portal';
export type EstadoConsulta =
  | 'pendiente'
  | 'en_revision'
  | 'respondida'
  | 'cerrada';

@Entity('consultas_remotas')
export class ConsultaRemota {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'varchar', length: 120 })
  email: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  telefono: string | null;

  @Column({
    type: 'enum',
    enum: ['landing', 'portal'],
    default: 'landing',
  })
  origen: OrigenConsulta;

  @Column({ type: 'varchar', length: 150 })
  asunto: string;

  @Column({ type: 'text' })
  mensaje: string;

  @Column({ type: 'text', nullable: true })
  respuestaTecnica: string | null;

  @Column({
    type: 'enum',
    enum: ['pendiente', 'en_revision', 'respondida', 'cerrada'],
    default: 'pendiente',
  })
  estado: EstadoConsulta;

  @Column({ type: 'int', nullable: true })
  clienteId: number | null;

  @ManyToOne(() => Cliente, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'clienteId' })
  cliente: Relation<Cliente> | null;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}