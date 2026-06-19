import { TeamEntity } from 'src/modules/team/entities/team.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum SiteStatus {
  UP = 'UP',
  DOWN = 'DOWN',
  UNKNOWN = 'UNKNOWN',
}

@Entity('sites')
export class SiteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'team_id' })
  teamId!: string;

  @Column()
  name!: string;

  @Column()
  url!: string;

  @Column({ name: 'check_interval', default: 60 })
  checkInterval!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ type: 'enum', enum: SiteStatus, default: SiteStatus.UNKNOWN })
  status!: SiteStatus;

  @Column({ name: 'timeout', default: 5000 })
  timeout!: number;

  @Column({ name: 'last_checked_at', nullable: true })
  lastCheckedAt!: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // İlişkiler
  @ManyToOne(() => TeamEntity, (team) => team.sites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team!: TeamEntity;
}
