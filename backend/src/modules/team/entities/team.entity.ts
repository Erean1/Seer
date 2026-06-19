import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { TeamMemberEntity } from './team-member.entity';
import { SiteEntity } from 'src/modules/site/entities/site.entity';

export enum SubscriptionPlan {
  FREE = 'FREE',
  PRO = 'PRO',
}

@Entity('teams')
export class TeamEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  slug!: string;

  @Column({
    type: 'enum',
    enum: SubscriptionPlan,
    default: SubscriptionPlan.FREE,
  })
  plan!: SubscriptionPlan;

  @Column({ name: 'stripe_customer_id', nullable: true })
  stripeCustomerId!: string;

  @Column({ name: 'stripe_subscription_id', nullable: true })
  stripeSubscriptionId!: string;

  @Column({ name: 'subscription_status', nullable: true })
  subscriptionStatus!: string; // active, past_due, canceled

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // İlişkiler
  @OneToMany(() => TeamMemberEntity, (member) => member.team)
  members!: TeamMemberEntity[];

  @OneToMany(() => SiteEntity, (site) => site.team)
  sites!: SiteEntity[];
}
