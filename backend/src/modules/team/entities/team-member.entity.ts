import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { TeamEntity } from './team.entity';
import { UserEntity } from 'src/modules/user/entities/user.entity';

export enum UserRole {
  OWNER = 'OWNER',
  DEVELOPER = 'DEVELOPER',
}

@Entity('team_members')
export class TeamMemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'team_id' })
  teamId!: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.DEVELOPER })
  role!: UserRole;

  @CreateDateColumn({ name: 'joined_at' })
  joinedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt!: string;

  // İlişkiler
  @ManyToOne(() => TeamEntity, (team) => team.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team!: TeamEntity;

  @ManyToOne(() => UserEntity, (user) => user.memberships, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;
}
