import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service';

export interface PhotoMetadata {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  latitude?: number;
  longitude?: number;
  description?: string;
}

@Injectable()
export class AiDocumentorService {
  constructor(private databaseService: DatabaseService) {}

  /**
   * AI Documentor Lite - Save photo evidence with metadata
   * Simulates AI processing of uploaded photos for order documentation
   */
  async savePhotoEvidence(
    order: any,
    photoMetadata: PhotoMetadata,
  ): Promise<any> {
    // Simulate AI processing delay
    await this.simulateAiProcessing();

    // Create photo record with metadata
    const photo = {
      ...photoMetadata,
      orderId: order.id,
    };

    // Simulate AI-generated description if not provided
    if (!photoMetadata.description) {
      photo.description = this.generateAiDescription(order, photoMetadata);
    }

    return this.databaseService.createPhoto(photo);
  }

  /**
   * Simulate AI processing time
   */
  private async simulateAiProcessing(): Promise<void> {
    // Simulate 100-500ms AI processing time
    const delay = Math.random() * 400 + 100;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Generate AI description based on order and photo metadata
   */
  private generateAiDescription(order: any, metadata: PhotoMetadata): string {
    const descriptions = [
      `Completed ${order.serviceType} service at ${order.location}`,
      `Work completion evidence for ${order.client}`,
      `Service documentation for ${order.serviceType} order`,
      `Task completion photo with GPS coordinates`,
      `Evidence of completed work for order #${order.id}`,
    ];

    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  /**
   * Get all photos for an order
   */
  async getOrderPhotos(orderId: number): Promise<any[]> {
    return this.databaseService.getPhotosByOrderId(orderId);
  }

  /**
   * Delete photo evidence
   */
  async deletePhoto(photoId: number): Promise<void> {
    this.databaseService.deletePhoto(photoId);
  }
}
