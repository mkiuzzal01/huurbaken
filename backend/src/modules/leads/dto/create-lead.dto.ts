import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OccupancyStatus, PropertyType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateLeadDto {
  @ApiProperty({ example: 'Jan van der Berg' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Transform(trimString)
  fullName!: string;

  @ApiProperty({ example: 'jan.vanderberg@example-huurbaken.de' })
  @IsEmail()
  @MaxLength(255)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;

  @ApiProperty({ example: '+49 30 5550199' })
  @IsString()
  @MinLength(6)
  @MaxLength(30)
  @Transform(trimString)
  phone!: string;

  @ApiProperty({ example: 'Friedrichstraße 120' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @Transform(trimString)
  propertyAddress!: string;

  @ApiProperty({ example: '10117' })
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Transform(trimString)
  postalCode!: string;

  @ApiProperty({ example: 'Berlin' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Transform(trimString)
  city!: string;

  @ApiProperty({ enum: PropertyType, example: PropertyType.MULTI_FAMILY_BUILDING })
  @IsEnum(PropertyType)
  propertyType!: PropertyType;

  @ApiProperty({ example: 6, minimum: 1, maximum: 5000 })
  @IsInt()
  @Min(1)
  @Max(5000)
  numberOfUnits!: number;

  @ApiProperty({ enum: OccupancyStatus, example: OccupancyStatus.FULLY_RENTED })
  @IsEnum(OccupancyStatus)
  occupancyStatus!: OccupancyStatus;

  @ApiPropertyOptional({ example: 1450000, minimum: 0, maximum: 1000000000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000_000)
  estimatedValue?: number;

  @ApiPropertyOptional({
    example: 'Currently leased to long-term residential tenants.',
    maxLength: 3000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(3000)
  @Transform(trimString)
  message?: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  @Equals(true, { message: 'Privacy policy consent must be accepted' })
  privacyConsent!: boolean;
}
