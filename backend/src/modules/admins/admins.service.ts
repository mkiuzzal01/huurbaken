import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SecurityService } from '../../common/services/security.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

export interface AdminProfileResponse {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const ADMIN_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class AdminsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly securityService: SecurityService,
  ) {}

  async getProfile(adminId: string): Promise<AdminProfileResponse> {
    const admin = await this.prisma.admin.findUnique({
      where: { id: adminId },
      select: ADMIN_PUBLIC_SELECT,
    });

    if (!admin) {
      throw new NotFoundException('Admin account not found');
    }

    return admin;
  }

  async updateProfile(
    adminId: string,
    dto: UpdateProfileDto,
  ): Promise<AdminProfileResponse> {
    if (!dto.name && !dto.email) {
      throw new BadRequestException('At least one profile field must be provided');
    }

    if (dto.email) {
      const existing = await this.prisma.admin.findUnique({
        where: { email: dto.email },
        select: { id: true },
      });
      if (existing && existing.id !== adminId) {
        throw new ConflictException('Email address is already in use');
      }
    }

    return this.prisma.admin.update({
      where: { id: adminId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
      },
      select: ADMIN_PUBLIC_SELECT,
    });
  }

  async changePassword(
    adminId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const admin = await this.prisma.admin.findUnique({
      where: { id: adminId },
      select: { id: true, password: true },
    });

    if (!admin) {
      throw new NotFoundException('Admin account not found');
    }

    const isCurrentValid = await this.securityService.verifyPassword(
      dto.currentPassword,
      admin.password,
    );

    if (!isCurrentValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from your current password',
      );
    }

    const newHash = await this.securityService.hashPassword(dto.newPassword);

    await this.prisma.$transaction([
      this.prisma.admin.update({
        where: { id: adminId },
        data: { password: newHash },
      }),
      this.prisma.refreshToken.updateMany({
        where: { adminId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { message: 'Password updated successfully' };
  }
}
