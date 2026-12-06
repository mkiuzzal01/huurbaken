import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { trimStringValue } from '../../../common/transforms/dto-transforms';

export class CreateLeadNoteDto {
  @ApiProperty({ example: 'Spoke with owner; awaiting rental overview PDF.' })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  @Transform(trimStringValue)
  content!: string;
}
