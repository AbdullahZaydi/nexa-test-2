import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MastersService } from './masters.service';
import { CreateMasterDto } from '../../common/dto/master.dto';
import { Master } from '../../entities/master.entity';

@ApiTags('masters')
@Controller('masters')
export class MastersController {
  constructor(private readonly mastersService: MastersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new master' })
  @ApiResponse({ status: 201, description: 'Master created successfully', type: Master })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createMaster(@Body() createMasterDto: CreateMasterDto): Promise<Master> {
    return await this.mastersService.createMaster(createMasterDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all masters' })
  @ApiResponse({ status: 200, description: 'List of masters', type: [Master] })
  async getAllMasters(): Promise<Master[]> {
    return await this.mastersService.getAllMasters();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active masters only' })
  @ApiResponse({ status: 200, description: 'List of active masters', type: [Master] })
  async getActiveMasters(): Promise<Master[]> {
    return await this.mastersService.getActiveMasters();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get master statistics' })
  @ApiResponse({ status: 200, description: 'Master statistics' })
  async getMasterStats() {
    return await this.mastersService.getMasterStats();
  }

  @Get('seed')
  @ApiOperation({ summary: 'Seed initial masters data' })
  @ApiResponse({ status: 200, description: 'Masters seeded successfully', type: [Master] })
  async seedMasters(): Promise<Master[]> {
    return await this.mastersService.seedMasters();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get master by ID' })
  @ApiResponse({ status: 200, description: 'Master details', type: Master })
  @ApiResponse({ status: 404, description: 'Master not found' })
  async getMasterById(@Param('id', ParseIntPipe) id: number): Promise<Master> {
    return await this.mastersService.getMasterById(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ summary: 'Deactivate master' })
  @ApiResponse({ status: 200, description: 'Master deactivated successfully', type: Master })
  @ApiResponse({ status: 404, description: 'Master not found' })
  async deactivateMaster(@Param('id', ParseIntPipe) id: number): Promise<Master> {
    return await this.mastersService.deactivateMaster(id);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Activate master' })
  @ApiResponse({ status: 200, description: 'Master activated successfully', type: Master })
  @ApiResponse({ status: 404, description: 'Master not found' })
  async activateMaster(@Param('id', ParseIntPipe) id: number): Promise<Master> {
    return await this.mastersService.activateMaster(id);
  }
}
