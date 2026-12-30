import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSlotDto {
  @ApiProperty({ example: '2027-01-12' })
  @IsNotEmpty()
  @IsString()
  date: string;

  @ApiProperty({ example: '09:00' })
  @IsNotEmpty()
  @IsString()
  startTime: string;

  @ApiProperty({ example: '09:30' })
  @IsNotEmpty()
  @IsString()
  endTime: string;

  @ApiProperty({ example: 'General Consultation' })
  @IsNotEmpty()
  @IsString()
  department: string;

  @ApiProperty({ example: 3, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacity: number;
}

export class QuerySlotsDto {
  @ApiPropertyOptional({ example: 'General Consultation' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ example: '2027-01-12' })
  @IsOptional()
  @IsString()
  date?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 6, default: 6 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 6;
}
