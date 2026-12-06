import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { SecurityService } from '../../common/services/security.service';
import {
  AuthenticatedAdmin,
  JwtAccessPayload,
  JwtRefreshPayload,
} from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import { parseDurationToMs } from './auth.constants';
import { LoginDto } from './dto/login.dto';

export interface AuthSessionResult {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  refreshExpiresAt: Date;
  admin: AuthenticatedAdmin;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly securityService: SecurityService,
  ) {}

  async login(dto: LoginDto): Promise<AuthSessionResult> {
    const admin = await this.prisma.admin.findUnique({
      where: { email: dto.email },
      select: { id: true, name: true, email: true, password: true },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await this.securityService.verifyPassword(
      dto.password,
      admin.password,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const safeAdmin: AuthenticatedAdmin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
    };

    const session = await this.issueTokenPair(safeAdmin);
    return session;
  }

  async refresh(rawRefreshToken: string | undefined): Promise<AuthSessionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const refreshSecret = this.configService.getOrThrow<string>('jwt.refreshSecret');
    let payload: JwtRefreshPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtRefreshPayload>(
        rawRefreshToken,
        { secret: refreshSecret },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokenHash = this.securityService.hashToken(rawRefreshToken);

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        admin: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!storedToken) {
      throw new UnauthorizedException('Refresh token not recognized');
    }

    // Reuse detection: if a revoked token is presented again, revoke all tokens for this admin
    if (storedToken.revokedAt !== null) {
      this.logger.warn(
        `Refresh token reuse detected for admin ${storedToken.adminId}; revoking all active tokens`,
      );
      await this.prisma.refreshToken.updateMany({
        where: { adminId: storedToken.adminId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token has already been used');
    }

    if (storedToken.expiresAt <= new Date()) {
      await this.prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token has expired');
    }

    const nextTokens = await this.buildTokenPair(storedToken.admin);

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: new Date() },
      }),
      this.prisma.refreshToken.create({
        data: {
          adminId: storedToken.admin.id,
          tokenHash: this.securityService.hashToken(nextTokens.refreshToken),
          expiresAt: nextTokens.refreshExpiresAt,
        },
      }),
    ]);

    return nextTokens;
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }

    const tokenHash = this.securityService.hashToken(rawRefreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokenPair(
    admin: AuthenticatedAdmin,
  ): Promise<AuthSessionResult> {
    const tokens = await this.buildTokenPair(admin);

    await this.prisma.refreshToken.create({
      data: {
        adminId: admin.id,
        tokenHash: this.securityService.hashToken(tokens.refreshToken),
        expiresAt: tokens.refreshExpiresAt,
      },
    });

    return tokens;
  }

  private async buildTokenPair(
    admin: AuthenticatedAdmin,
  ): Promise<AuthSessionResult> {
    const accessSecret = this.configService.getOrThrow<string>('jwt.accessSecret');
    const accessExpiresIn =
      this.configService.get<string>('jwt.accessExpiresIn') ?? '15m';
    const refreshSecret =
      this.configService.getOrThrow<string>('jwt.refreshSecret');
    const refreshExpiresIn =
      this.configService.get<string>('jwt.refreshExpiresIn') ?? '7d';

    const accessMs = parseDurationToMs(accessExpiresIn);
    const refreshMs = parseDurationToMs(refreshExpiresIn);
    const accessSeconds = Math.floor(accessMs / 1000);
    const refreshSeconds = Math.floor(refreshMs / 1000);

    const accessPayload: JwtAccessPayload = {
      sub: admin.id,
      email: admin.email,
      name: admin.name,
    };

    const refreshPayload: JwtRefreshPayload = {
      sub: admin.id,
      jti: this.securityService.generateTokenId(),
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: accessSecret,
        expiresIn: accessSeconds,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: refreshSecret,
        expiresIn: refreshSeconds,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresInSeconds: accessSeconds,
      refreshExpiresAt: new Date(Date.now() + refreshMs),
      admin,
    };
  }
}
