import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
} from 'typeorm';
import { TeamMemberEntity } from './team-member.entity';
import { SiteEntity } from 'src/modules/site/entities/site.entity';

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

  // İlişkiler
  @OneToMany(() => TeamMemberEntity, (member) => member.team)
  members!: TeamMemberEntity[];

  @OneToMany(() => SiteEntity, (site) => site.team)
  sites!: SiteEntity[];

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
