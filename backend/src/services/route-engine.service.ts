import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service';

export interface AssignmentResult {
  master: any;
  score: number;
  distance: number;
  reason: string;
}

@Injectable()
export class RouteEngineService {
  constructor(private databaseService: DatabaseService) {}

  /**
   * Route Engine v1 - Compute assignment using distance + rating weighting
   * Simple heuristic assignment algorithm
   */
  async findBestMaster(order: any): Promise<AssignmentResult | null> {
    const availableMasters = await this.getAvailableMasters(order.serviceType);
    
    if (availableMasters.length === 0) {
      return null;
    }

    const assignments = await Promise.all(
      availableMasters.map(master => this.calculateAssignmentScore(order, master))
    );

    // Sort by score (higher is better)
    assignments.sort((a, b) => b.score - a.score);

    return assignments[0];
  }

  /**
   * Get available masters for a service type
   */
  private async getAvailableMasters(serviceType: string): Promise<any[]> {
    const masters = this.databaseService.getMasters();
    return masters.filter(master => master.isActive);
  }

  /**
   * Calculate assignment score for a master
   * Score = Rating Weight (40%) + Distance Weight (40%) + Load Weight (20%)
   */
  private async calculateAssignmentScore(
    order: any,
    master: any,
  ): Promise<AssignmentResult> {
    const distance = this.calculateDistance(order.location, master.location);
    const ratingScore = this.calculateRatingScore(master.rating);
    const loadScore = this.calculateLoadScore(master);
    
    // Weighted score calculation
    const distanceScore = this.calculateDistanceScore(distance);
    const score = (ratingScore * 0.4) + (distanceScore * 0.4) + (loadScore * 0.2);
    
    const reason = this.generateAssignmentReason(master, distance, ratingScore, loadScore);

    return {
      master,
      score,
      distance,
      reason,
    };
  }

  /**
   * Calculate distance between two locations (simplified)
   * In a real implementation, this would use a geocoding service
   */
  private calculateDistance(orderLocation: string, masterLocation: string): number {
    // Mock distance calculation based on location strings
    // In reality, you'd use coordinates and calculate actual distance
    const orderHash = this.hashString(orderLocation);
    const masterHash = this.hashString(masterLocation);
    
    // Simulate distance in kilometers (0-50km range)
    return Math.abs(orderHash - masterHash) % 50;
  }

  /**
   * Calculate rating score (0-1 scale)
   */
  private calculateRatingScore(rating: number): number {
    return rating / 5.0; // Normalize to 0-1 scale
  }

  /**
   * Calculate distance score (0-1 scale, closer is better)
   */
  private calculateDistanceScore(distance: number): number {
    // Closer distance = higher score
    // Max distance considered is 50km
    return Math.max(0, 1 - (distance / 50));
  }

  /**
   * Calculate load score based on current workload
   */
  private calculateLoadScore(master: any): number {
    const completionRate = master.totalOrders > 0 
      ? master.completedOrders / master.totalOrders 
      : 1;
    
    // Higher completion rate = better score
    return completionRate;
  }

  /**
   * Generate assignment reason for transparency
   */
  private generateAssignmentReason(
    master: any,
    distance: number,
    ratingScore: number,
    loadScore: number,
  ): string {
    const reasons = [];
    
    if (ratingScore > 0.8) {
      reasons.push('high rating');
    }
    if (distance < 10) {
      reasons.push('close proximity');
    }
    if (loadScore > 0.8) {
      reasons.push('low workload');
    }
    
    return reasons.length > 0 
      ? `Assigned based on: ${reasons.join(', ')}`
      : 'Assigned based on availability';
  }

  /**
   * Simple string hash function for mock distance calculation
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get assignment statistics
   */
  async getAssignmentStats(): Promise<{
    totalMasters: number;
    activeMasters: number;
    averageRating: number;
    averageDistance: number;
  }> {
    const masters = this.databaseService.getMasters();
    const activeMasters = masters.filter(m => m.isActive);
    
    const averageRating = activeMasters.length > 0
      ? activeMasters.reduce((sum, m) => sum + m.rating, 0) / activeMasters.length
      : 0;

    return {
      totalMasters: masters.length,
      activeMasters: activeMasters.length,
      averageRating,
      averageDistance: 15, // Mock average distance
    };
  }
}
