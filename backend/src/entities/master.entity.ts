import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Order } from './order.entity';

@Entity('masters')
export class Master {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column()
  phone: string;

  @Column()
  location: string;

  @Column('decimal', { precision: 10, scale: 6 })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 6 })
  longitude: number;

  @Column('decimal', { precision: 3, scale: 2, default: 5.0 })
  rating: number;

  @Column({ default: 0 })
  totalOrders: number;

  @Column({ default: 0 })
  completedOrders: number;

  @Column({ default: true })
  isActive: boolean;

  @Column('simple-array', { nullable: true })
  skills: string[];

  @Column({ nullable: true })
  bio: string;

  @OneToMany(() => Order, order => order.assignedMaster)
  orders: Order[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
