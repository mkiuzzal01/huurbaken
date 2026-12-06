import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateContactMessageDto {
  @ApiProperty({ example: 'Anna Meyer' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Transform(trimString)
  name!: string;

  @ApiProperty({ example: 'anna.meyer@example-huurbaken.de' })
  @IsEmail()
  @MaxLength(255)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;

  @ApiProperty({ example: 'Question regarding multi-family building valuation' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @Transform(trimString)
  subject!: string;

  @ApiProperty({ example: 'Could we schedule an introductory phone call next week?' })
  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  @Transform(trimString)
  message!: string;
}
