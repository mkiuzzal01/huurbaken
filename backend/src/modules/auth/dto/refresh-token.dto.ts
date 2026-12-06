import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiPropertyOptional({
    description:
      'Optional refresh token fallback when HTTP-only cookies are not used (e.g., API testing)',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
