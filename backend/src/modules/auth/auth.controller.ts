import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CookieOptions, Request, Response } from 'express';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedAdmin } from '../../common/types/auth.types';
import { AdminProfileResponse, AdminsService } from '../admins/admins.service';
import { REFRESH_TOKEN_COOKIE_NAME } from './auth.constants';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

interface PublicAuthResponse {
  accessToken: string;
  expiresInSeconds: number;
  admin: AuthenticatedAdmin;
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly adminsService: AdminsService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Authenticate admin and issue access + refresh tokens' })
  @ApiResponse({ status: 200, description: 'Authenticated successfully' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicAuthResponse> {
    const session = await this.authService.login(dto);
    this.setRefreshCookie(response, session.refreshToken, session.refreshExpiresAt);

    return {
      accessToken: session.accessToken,
      expiresInSeconds: session.expiresInSeconds,
      admin: session.admin,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Rotate refresh token and issue a new access token' })
  @ApiResponse({ status: 200, description: 'Tokens rotated successfully' })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refresh(
    @Req() request: Request,
    @Body() dto: RefreshTokenDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicAuthResponse> {
    const cookieToken = request.cookies?.[REFRESH_TOKEN_COOKIE_NAME] as
      | string
      | undefined;
    const rawToken = cookieToken ?? dto.refreshToken;

    const session = await this.authService.refresh(rawToken);
    this.setRefreshCookie(response, session.refreshToken, session.refreshExpiresAt);

    return {
      accessToken: session.accessToken,
      expiresInSeconds: session.expiresInSeconds,
      admin: session.admin,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke refresh token and clear session cookie' })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(
    @Req() request: Request,
    @Body() dto: RefreshTokenDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string }> {
    const cookieToken = request.cookies?.[REFRESH_TOKEN_COOKIE_NAME] as
      | string
      | undefined;
    const rawToken = cookieToken ?? dto.refreshToken;

    await this.authService.logout(rawToken);
    this.clearRefreshCookie(response);

    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get currently authenticated admin account' })
  @ApiResponse({ status: 200, description: 'Authenticated admin returned' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async me(
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ): Promise<AdminProfileResponse> {
    return this.adminsService.getProfile(admin.id);
  }

  private getCookieOptions(expires?: Date): CookieOptions {
    const secure = this.configService.get<boolean>('cookie.secure') ?? false;
    const sameSite =
      this.configService.get<'lax' | 'strict' | 'none'>('cookie.sameSite') ?? 'lax';

    return {
      httpOnly: true,
      secure,
      sameSite,
      path: '/api/auth',
      ...(expires ? { expires } : {}),
    };
  }

  private setRefreshCookie(
    response: Response,
    token: string,
    expires: Date,
  ): void {
    response.cookie(
      REFRESH_TOKEN_COOKIE_NAME,
      token,
      this.getCookieOptions(expires),
    );
  }

  private clearRefreshCookie(response: Response): void {
    response.clearCookie(REFRESH_TOKEN_COOKIE_NAME, this.getCookieOptions());
  }
}
