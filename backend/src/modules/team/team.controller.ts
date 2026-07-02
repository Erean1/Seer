import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { TeamService } from './team.service';
import { CreateTeamRequestDto } from './dtos/create-team.request.dto';
import { AccessAuthGuard } from 'src/infrastructure/guards/access-auth.guard';
import { GetCurrentUserId } from 'src/infrastructure/decorators/current-user-id.decorator';
import { TeamEntity } from './entities/team.entity';
import { UpdateTeamRequestDto } from './dtos/update-team.request.dto';
import { TeamMemberEntity, UserRole } from './entities/team-member.entity';
import { Throttle } from '@nestjs/throttler';
import { TeamRoleGuard } from 'src/infrastructure/guards/team-role.guard';
import { Roles } from 'src/infrastructure/decorators/roles.decorator';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Throttle({ read: {} })
  @Get()
  @UseGuards(AccessAuthGuard)
  async getMyTeams(@GetCurrentUserId() userId: string): Promise<TeamEntity[]> {
    return this.teamService.getMyTeams(userId);
  }

  @Throttle({ read: {} })
  @Get('/:teamId')
  @Roles(UserRole.DEVELOPER, UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async getTeam(@Param('teamId') teamId: string): Promise<TeamEntity | null> {
    return await this.teamService.getTeam(teamId);
  }

  @Throttle({ write: {} })
  @Post()
  @UseGuards(AccessAuthGuard)
  async createTeam(
    @Body() teamData: CreateTeamRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<TeamEntity> {
    return await this.teamService.createTeam(teamData, userId);
  }

  @Throttle({ write: {} })
  @Put('/:teamId')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async updateTeam(
    @Param('teamId') teamId: string,
    @Body() teamData: UpdateTeamRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<TeamEntity> {
    return this.teamService.updateTeam(userId, teamId, teamData);
  }

  @Throttle({ write: {} })
  @Delete('/:teamId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async deleteTeam(
    @Param('teamId') teamId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<void> {
    await this.teamService.deleteTeam(userId, teamId);
  }

  // Members

  @Throttle({ read: {} })
  @Get('/:teamId/members')
  @Roles(UserRole.DEVELOPER, UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async getMembers(
    @Param('teamId') teamId: string,
  ): Promise<TeamMemberEntity[]> {
    return await this.teamService.getMembers(teamId);
  }

  @Throttle({ write: {} })
  @Post('/:teamId/members/add-member')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async addMember(
    @Param('teamId') teamId: string,
    @Body('userId') userId: string,
    @GetCurrentUserId('reqUserId') reqUserId: string,
  ): Promise<TeamMemberEntity> {
    return this.teamService.addMember(teamId, userId, reqUserId);
  }

  @Throttle({ write: {} })
  @Post('/:teamId/members/remove-member')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  async removeMember(
    @Param('teamId') teamId: string,
    @Body('userId') userId: string,
    @GetCurrentUserId('reqUserId') reqUserId: string,
  ): Promise<void> {
    await this.teamService.removeMember(teamId, userId, reqUserId);
  }
}
