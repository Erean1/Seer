import { UserEntity } from 'src/modules/user/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { TeamEntity } from './team.entity'; // Kendi dosya yoluna göre düzenle

@Entity('team_invite')
export class TeamInviteCodeEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'team_id' })
  teamId!: string;

  @Column({ name: 'invite_code', unique: true })
  code!: string;

  @Column({ name: 'expires_at' })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  // --- İlişkiler ---

  @ManyToOne(() => UserEntity, (user) => user.invites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @ManyToOne(() => TeamEntity, (team) => team.invites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team!: TeamEntity;

  // --- Hook'lar ---

  @BeforeInsert()
  setExpiresAt() {
    if (!this.expiresAt) {
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 1);
      this.expiresAt = expirationDate;
    }
  }
}
