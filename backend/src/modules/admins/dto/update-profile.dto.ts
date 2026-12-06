import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import {
  normalizeEmailValue,
  trimStringValue,
} from '../../../common/transforms/dto-transforms';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Huurbaken Administrator', minLength: 2, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Transform(trimStringValue)
  name?: string;

  @ApiPropertyOptional({ example: 'admin@huurbaken-demo.de' })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  @Transform(normalizeEmailValue)
  email?: string;
}
