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
import { TeamRoleGuard } from 'src/infrastructure/guards/team-role.guard';
import { Roles } from 'src/infrastructure/decorators/roles.decorator';
import { GetTeamResponseDto } from './dtos/get-team.response.dto';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  // Get User's Teams
  @Get()
  @UseGuards(AccessAuthGuard)
  getMyTeams(@GetCurrentUserId() userId: string): Promise<TeamEntity[]> {
    return this.teamService.getMyTeams(userId);
  }

  // Get spesific team
  @Get('/:teamId')
  @Roles(UserRole.DEVELOPER, UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  getTeam(@Param('teamId') teamId: string): Promise<GetTeamResponseDto | null> {
    return this.teamService.getTeam(teamId);
  }

  // Create Team
  @Post()
  @UseGuards(AccessAuthGuard)
  createTeam(
    @Body() teamData: CreateTeamRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<TeamEntity> {
    return this.teamService.createTeam(teamData, userId);
  }

  // Update Team
  @Put('/:teamId')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  updateTeam(
    @Param('teamId') teamId: string,
    @Body() teamData: UpdateTeamRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<TeamEntity> {
    return this.teamService.updateTeam(userId, teamId, teamData);
  }

  // Delete Team
  @Delete('/:teamId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  deleteTeam(
    @Param('teamId') teamId: string,
    @GetCurrentUserId() userId: string,
  ): void {
    this.teamService.deleteTeam(userId, teamId);
  }

  // Members

  // Get Team's members
  @Get('/:teamId/members')
  @Roles(UserRole.DEVELOPER, UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  getMembers(@Param('teamId') teamId: string) {
    return this.teamService.getMembers(teamId);
  }

  // Team Invite Code
  @Post('/:teamId/invite')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  sendTeamInviteCode(
    @Param('teamId') teamId: string,
    @Body('username') username: string,
    @GetCurrentUserId('reqUserId') reqUserId: string,
  ) {
    return this.teamService.sendTeamInviteCode(teamId, username, reqUserId);
  }

  // Join Team
  @Post('/join')
  @UseGuards(AccessAuthGuard)
  joinTeam(
    @Body('inviteCode') inviteCode: string,
    @GetCurrentUserId() userId: string,
  ) {
    return this.teamService.joinTeam(userId, inviteCode);
  }

  // Remove Member
  @Delete('/:teamId/members/:userId')
  @Roles(UserRole.OWNER)
  @UseGuards(AccessAuthGuard, TeamRoleGuard)
  removeMember(
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
    @GetCurrentUserId('reqUserId') reqUserId: string,
  ): void {
    this.teamService.removeMember(teamId, userId, reqUserId);
  }
}
