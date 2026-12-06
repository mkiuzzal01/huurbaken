import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import {
  normalizeEmailValue,
  trimStringValue,
} from '../../../common/transforms/dto-transforms';

export class CreateContactMessageDto {
  @ApiProperty({ example: 'Anna Meyer' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Transform(trimStringValue)
  name!: string;

  @ApiProperty({ example: 'anna.meyer@example-huurbaken.de' })
  @IsEmail()
  @MaxLength(255)
  @Transform(normalizeEmailValue)
  email!: string;

  @ApiProperty({ example: 'Question regarding multi-family building valuation' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @Transform(trimStringValue)
  subject!: string;

  @ApiProperty({ example: 'Could we schedule an introductory phone call next week?' })
  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  @Transform(trimStringValue)
  message!: string;
}
