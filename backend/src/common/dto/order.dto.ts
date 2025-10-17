import { IsString, IsEnum, IsOptional, IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ServiceType } from '../../entities/order.entity';

export class CreateOrderDto {
  @ApiProperty({ description: 'Client name', example: 'John Doe' })
  @IsString()
  client: string;

  @ApiProperty({ description: 'Service location', example: '123 Main St, New York, NY' })
  @IsString()
  location: string;

  @ApiProperty({ 
    description: 'Type of service', 
    enum: ServiceType,
    example: ServiceType.CLEANING 
  })
  @IsEnum(ServiceType)
  serviceType: ServiceType;

  @ApiProperty({ description: 'Order description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Order priority', required: false })
  @IsOptional()
  @IsString()
  priority?: string;

  @ApiProperty({ description: 'Estimated duration in minutes', required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  estimatedDuration?: number;
}

export class AssignOrderDto {
  @ApiProperty({ description: 'Master ID to assign', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  masterId?: number;
}

export class CloseOrderDto {
  @ApiProperty({ description: 'Completion notes', required: false })
  @IsOptional()
  @IsString()
  completionNotes?: string;
}
