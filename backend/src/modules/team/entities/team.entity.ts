import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  DeleteDateColumn,
} from 'typeorm';
import { TeamMemberEntity } from './team-member.entity';
import { SiteEntity } from 'src/modules/site/entities/site.entity';
import { NotificationEntity } from 'src/modules/notifications/entities/notification.entity';
import { TeamInviteCodeEntity } from './team-invite-code.entity';

@Entity('teams')
export class TeamEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'team_name' })
  teamName!: string;

  @Column({ unique: true })
  slug!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt!: string;

  // İlişkiler
  @OneToMany(() => TeamMemberEntity, (member) => member.team)
  members!: TeamMemberEntity[];

  @OneToMany(() => SiteEntity, (site) => site.team)
  sites!: SiteEntity[];

  @OneToMany(() => NotificationEntity, (notification) => notification.team)
  notifications!: NotificationEntity[];

  @OneToMany(() => TeamInviteCodeEntity, (invite) => invite.team)
  invites!: TeamInviteCodeEntity[];

  @BeforeInsert()
  generateSlug() {
    return (this.slug = this.teamName.toLowerCase())
      .trim()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');
  }
}
