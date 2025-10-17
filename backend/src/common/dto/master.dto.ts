import { IsString, IsEmail, IsNumber, IsOptional, IsBoolean, IsArray, IsPositive, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMasterDto {
  @ApiProperty({ description: 'Master name', example: 'Alice Johnson' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Master email', example: 'alice@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Master phone', example: '+1234567890' })
  @IsString()
  phone: string;

  @ApiProperty({ description: 'Master location', example: '456 Oak Ave, New York, NY' })
  @IsString()
  location: string;

  @ApiProperty({ description: 'Latitude coordinate', example: 40.7128 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ description: 'Longitude coordinate', example: -74.0060 })
  @IsNumber()
  longitude: number;

  @ApiProperty({ description: 'Master rating (1-5)', example: 4.5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiProperty({ description: 'Master skills', example: ['cleaning', 'maintenance'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiProperty({ description: 'Master bio', required: false })
  @IsOptional()
  @IsString()
  bio?: string;
}
