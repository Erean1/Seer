import { SiteEntity } from 'src/modules/site/entities/site.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum SiteStatus {
  UP = 'UP',
  DOWN = 'DOWN',
  UNKNOWN = 'UNKNOWN',
}

@Entity({ name: 'site_logs' })
export class SiteLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'site_id' })
  siteId!: string;

  @Column({ enum: SiteStatus, default: SiteStatus.UNKNOWN })
  status!: SiteStatus;

  @Column({ name: 'status_code', nullable: true })
  statusCode!: number;

  @Column({ name: 'response_time', nullable: true })
  responseTime!: number;

  @Column({ name: 'message', nullable: true })
  message!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  // İlişki
  @ManyToOne(() => SiteEntity, (site) => site.siteLogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site!: SiteEntity;
}
