import { SiteEntity } from 'src/modules/site/entities/site.entity';
import { TeamEntity } from 'src/modules/team/entities/team.entity';
import { UserEntity } from 'src/modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'notifications' })
export class NotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', nullable: true, default: null })
  userId!: string;

  @Column({ name: 'site_id', nullable: true, default: null })
  siteId!: string;

  @Column({ name: 'team_id', nullable: true, default: null })
  teamId!: string;

  @Column()
  title!: string;

  @Column()
  message!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: string;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt!: string;

  // İlişkiler
  @ManyToOne(() => UserEntity, (user) => user.notifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @ManyToOne(() => SiteEntity, (site) => site.notifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'site_id' })
  site!: SiteEntity;

  @ManyToOne(() => TeamEntity, (team) => team.notifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'team_id' })
  team!: TeamEntity;
}
