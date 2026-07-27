import { NotificationEntity } from 'src/modules/notifications/entities/notification.entity';
import { SiteLogEntity } from 'src/modules/site-log/entities/site-log.entity';
import { TeamEntity } from 'src/modules/team/entities/team.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  DeleteDateColumn,
} from 'typeorm';

@Entity('sites')
export class SiteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ name: 'team_id' })
  team_id!: string;

  @Column()
  url!: string;

  @Column({ name: 'check_interval', default: 60 })
  checkInterval!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ name: 'timeout', default: 5000 })
  timeout!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt!: string;

  // İlişkiler
  @ManyToOne(() => TeamEntity, (team) => team.sites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team!: TeamEntity;

  @OneToMany(() => SiteLogEntity, (siteLog) => siteLog.site, {
    onDelete: 'CASCADE',
  })
  siteLogs!: SiteLogEntity[];

  @OneToMany(() => NotificationEntity, (notification) => notification.site)
  notifications!: NotificationEntity[];
}
