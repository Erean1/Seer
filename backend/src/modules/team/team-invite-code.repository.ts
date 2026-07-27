import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TeamInviteCodeEntity } from './entities/team-invite-code.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TeamInviteCodeRepository {
  constructor(
    @InjectRepository(TeamInviteCodeEntity)
    private readonly teamInviteCodeRepository: Repository<TeamInviteCodeEntity>,
  ) {}

  findOne(userId: string, inviteCode: string) {
    return this.teamInviteCodeRepository
      .createQueryBuilder('teamInviteCode')
      .where('teamInviteCode.user_id = :userId', { userId })
      .andWhere('teamInviteCode.invite_code = :inviteCode', { inviteCode })
      .getOne();
  }

  create(data) {
    const teamInviteCode = this.teamInviteCodeRepository.create({
      code: data.inviteCode,
      ...data,
    });
    return this.teamInviteCodeRepository.save(teamInviteCode);
  }

  async delete(codeId: string) {
    return await this.teamInviteCodeRepository.delete({ id: codeId });
  }
}
