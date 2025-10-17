import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMasterDto } from '../../common/dto/master.dto';
import { DatabaseService } from '../../services/database.service';

@Injectable()
export class MastersService {
  constructor(private databaseService: DatabaseService) {}

  /**
   * Create a new master
   */
  async createMaster(createMasterDto: CreateMasterDto): Promise<any> {
    const master = {
      ...createMasterDto,
      totalOrders: 0,
      completedOrders: 0,
      isActive: true,
    };
    return this.databaseService.createMaster(master);
  }

  /**
   * Get all masters
   */
  async getAllMasters(): Promise<any[]> {
    return this.databaseService.getMasters();
  }

  /**
   * Get active masters only
   */
  async getActiveMasters(): Promise<any[]> {
    const masters = this.databaseService.getMasters();
    return masters.filter(master => master.isActive);
  }

  /**
   * Get master by ID
   */
  async getMasterById(id: number): Promise<any> {
    const master = this.databaseService.getMasterById(id);
    if (!master) {
      throw new NotFoundException(`Master with ID ${id} not found`);
    }
    return master;
  }

  /**
   * Update master
   */
  async updateMaster(id: number, updateData: any): Promise<any> {
    const master = await this.getMasterById(id);
    return this.databaseService.updateMaster(id, updateData);
  }

  /**
   * Deactivate master
   */
  async deactivateMaster(id: number): Promise<any> {
    return this.updateMaster(id, { isActive: false });
  }

  /**
   * Activate master
   */
  async activateMaster(id: number): Promise<any> {
    return this.updateMaster(id, { isActive: true });
  }

  /**
   * Get master statistics
   */
  async getMasterStats(): Promise<{
    total: number;
    active: number;
    averageRating: number;
    totalOrders: number;
    completedOrders: number;
  }> {
    const masters = this.databaseService.getMasters();
    const activeMasters = masters.filter(m => m.isActive);
    
    const totalOrders = masters.reduce((sum, m) => sum + m.totalOrders, 0);
    const completedOrders = masters.reduce((sum, m) => sum + m.completedOrders, 0);
    const averageRating = activeMasters.length > 0
      ? activeMasters.reduce((sum, m) => sum + m.rating, 0) / activeMasters.length
      : 0;

    return {
      total: masters.length,
      active: activeMasters.length,
      averageRating,
      totalOrders,
      completedOrders,
    };
  }

  /**
   * Seed initial masters data
   */
  async seedMasters(): Promise<any[]> {
    return this.databaseService.seedInitialData();
  }
}
