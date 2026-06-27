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
import { TeamMemberEntity } from './entities/team-member.entity';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get()
  @UseGuards(AccessAuthGuard)
  async getMyTeams(@GetCurrentUserId() userId: string): Promise<TeamEntity[]> {
    return this.teamService.getMyTeams(userId);
  }

  @Get('/:teamId')
  @UseGuards(AccessAuthGuard)
  async getTeam(@Param('teamId') teamId: string): Promise<TeamEntity | null> {
    return await this.teamService.getTeam(teamId);
  }

  @Post()
  @UseGuards(AccessAuthGuard)
  async createTeam(
    @Body() teamData: CreateTeamRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<TeamEntity> {
    return await this.teamService.createTeam(teamData, userId);
  }

  @Put('/:teamId')
  @UseGuards(AccessAuthGuard)
  async updateTeam(
    @Param('teamId') teamId: string,
    @Body() teamData: UpdateTeamRequestDto,
    @GetCurrentUserId() userId: string,
  ): Promise<TeamEntity> {
    return this.teamService.updateTeam(userId, teamId, teamData);
  }

  @Delete('/:teamId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AccessAuthGuard)
  async deleteTeam(
    @Param('teamId') teamId: string,
    @GetCurrentUserId() userId: string,
  ): Promise<void> {
    await this.teamService.deleteTeam(userId, teamId);
  }

  // Members

  @Get('/:teamId/members')
  async getMembers(
    @Param('teamId') teamId: string,
  ): Promise<TeamMemberEntity[]> {
    return await this.teamService.getMembers(teamId);
  }

  @Post('/:teamId/members/add-member')
  @UseGuards(AccessAuthGuard)
  async addMember(
    @Param('teamId') teamId: string,
    @Body('userId') userId: string,
    @GetCurrentUserId('reqUserId') reqUserId: string,
  ): Promise<TeamMemberEntity> {
    return this.teamService.addMember(teamId, userId, reqUserId);
  }

  @Post('/:teamId/members/remove-member')
  @UseGuards(AccessAuthGuard)
  async removeMember(
    @Param('teamId') teamId: string,
    @Body('userId') userId: string,
    @GetCurrentUserId('reqUserId') reqUserId: string,
  ): Promise<void> {
    await this.teamService.removeMember(teamId, userId, reqUserId);
  }
}
