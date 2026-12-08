import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

export type RolUsuario = 'admin' | 'tecnico' | 'cliente';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'tecnico', 'cliente'],
    default: 'cliente',
  })
  rol: RolUsuario;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({ type: 'int', default: 0 })
  intentosFallidos: number;

  @Column({ type: 'datetime', nullable: true })
  bloqueadoHasta: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  resetToken: string | null;

  @Column({ type: 'datetime', nullable: true })
  resetTokenExpires: Date | null;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}