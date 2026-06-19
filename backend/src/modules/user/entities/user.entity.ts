import { TeamMemberEntity } from 'src/modules/team/entities/team-member.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 50 })
  email!: string;

  @Column({ length: 100 })
  username!: string;

  @Column({ name: 'password_hash' })
  passwordHash!: string;

  @Column({ name: 'refresh_token_hash', nullable: true })
  refreshTokenHash!: string;

  @Column({ name: 'is_verified', default: false })
  isVerified!: boolean;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl!: string;

  @Column({ name: 'verify_otp', default: '' })
  verifyOtp!: string;

  @Column({ name: 'verify_otp_expire_at', nullable: true })
  verifyOtpExpireAt!: Date;

  @Column({ name: 'reset_otp', default: '' })
  resetOtp!: string;

  @Column({ name: 'reset_otp_expire_at', nullable: true })
  resetOtpExpireAt!: Date;

  @Column({ nullable: true })
  role!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // İlişkiler
  @OneToMany(() => TeamMemberEntity, (member) => member.user)
  memberships!: TeamMemberEntity[];
}
