import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Master } from './master.entity';
import { Photo } from './photo.entity';

export enum OrderStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum ServiceType {
  CLEANING = 'cleaning',
  MAINTENANCE = 'maintenance',
  REPAIR = 'repair',
  INSTALLATION = 'installation',
  INSPECTION = 'inspection'
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  client: string;

  @Column()
  location: string;

  @Column({
    type: 'enum',
    enum: ServiceType
  })
  serviceType: ServiceType;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING
  })
  status: OrderStatus;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  priority: string;

  @Column({ nullable: true })
  estimatedDuration: number; // in minutes

  @Column({ nullable: true })
  assignedMasterId: number;

  @ManyToOne(() => Master, master => master.orders)
  @JoinColumn({ name: 'assignedMasterId' })
  assignedMaster: Master;

  @OneToMany(() => Photo, photo => photo.order)
  photos: Photo[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;
}
