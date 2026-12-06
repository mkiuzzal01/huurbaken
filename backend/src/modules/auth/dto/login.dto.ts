import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { normalizeEmailValue } from '../../../common/transforms/dto-transforms';

export class LoginDto {
  @ApiProperty({ example: 'admin@huurbaken-demo.de' })
  @IsEmail()
  @Transform(normalizeEmailValue)
  email!: string;

  @ApiProperty({ example: 'ChangeMeStrong123!' })
  @IsString()
  @MinLength(1)
  password!: string;
}
