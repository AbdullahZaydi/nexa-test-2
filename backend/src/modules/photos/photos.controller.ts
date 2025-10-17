import {
  Controller,
  Get,
  Delete,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PhotosService } from './photos.service';
import { Photo } from '../../entities/photo.entity';

@ApiTags('photos')
@Controller('photos')
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get photo statistics' })
  @ApiResponse({ status: 200, description: 'Photo statistics' })
  async getPhotoStats() {
    return await this.photosService.getPhotoStats();
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Get all photos for an order' })
  @ApiResponse({ status: 200, description: 'List of photos', type: [Photo] })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async getOrderPhotos(@Param('orderId', ParseIntPipe) orderId: number): Promise<Photo[]> {
    return await this.photosService.getOrderPhotos(orderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get photo by ID' })
  @ApiResponse({ status: 200, description: 'Photo details', type: Photo })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async getPhotoById(@Param('id', ParseIntPipe) id: number): Promise<Photo> {
    return await this.photosService.getPhotoById(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete photo' })
  @ApiResponse({ status: 200, description: 'Photo deleted successfully' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async deletePhoto(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.photosService.deletePhoto(id);
    return { message: 'Photo deleted successfully' };
  }
}
