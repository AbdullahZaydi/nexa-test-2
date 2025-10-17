import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../services/database.service';

@Injectable()
export class PhotosService {
  constructor(private databaseService: DatabaseService) {}

  /**
   * Get all photos for an order
   */
  async getOrderPhotos(orderId: number): Promise<any[]> {
    const order = this.databaseService.getOrderById(orderId);
    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }
    return this.databaseService.getPhotosByOrderId(orderId);
  }

  /**
   * Get photo by ID
   */
  async getPhotoById(id: number): Promise<any> {
    const photo = this.databaseService.getPhotoById(id);
    if (!photo) {
      throw new NotFoundException(`Photo with ID ${id} not found`);
    }
    return photo;
  }

  /**
   * Delete photo
   */
  async deletePhoto(id: number): Promise<void> {
    const photo = await this.getPhotoById(id);
    const deleted = this.databaseService.deletePhoto(id);
    if (!deleted) {
      throw new NotFoundException(`Photo with ID ${id} not found`);
    }
  }

  /**
   * Get photo statistics
   */
  async getPhotoStats(): Promise<{
    totalPhotos: number;
    photosWithGps: number;
    averageFileSize: number;
    photosByOrder: { orderId: number; count: number }[];
  }> {
    const photos = this.databaseService.getPhotos();
    
    const photosWithGps = photos.filter(p => p.latitude && p.longitude).length;
    const averageFileSize = photos.length > 0 
      ? photos.reduce((sum, p) => sum + p.size, 0) / photos.length 
      : 0;

    // Group photos by order
    const photosByOrder = photos.reduce((acc, photo) => {
      const orderId = photo.orderId;
      acc[orderId] = (acc[orderId] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const photosByOrderArray = Object.entries(photosByOrder).map(([orderId, count]) => ({
      orderId: parseInt(orderId),
      count: count as number,
    }));

    return {
      totalPhotos: photos.length,
      photosWithGps,
      averageFileSize,
      photosByOrder: photosByOrderArray,
    };
  }
}
