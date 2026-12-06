import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedAdmin } from '../../common/types/auth.types';
import { AdminProfileResponse, AdminsService } from './admins.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('Admin Profile')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Retrieve authenticated admin profile' })
  @ApiResponse({ status: 200, description: 'Admin profile returned' })
  async getProfile(
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ): Promise<AdminProfileResponse> {
    return this.adminsService.getProfile(admin.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update authenticated admin profile' })
  @ApiResponse({ status: 200, description: 'Admin profile updated' })
  async updateProfile(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: UpdateProfileDto,
  ): Promise<AdminProfileResponse> {
    return this.adminsService.updateProfile(admin.id, dto);
  }

  @Patch('change-password')
  @ApiOperation({ summary: 'Change authenticated admin password' })
  @ApiResponse({ status: 200, description: 'Password updated successfully' })
  async changePassword(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    return this.adminsService.changePassword(admin.id, dto);
  }
}
