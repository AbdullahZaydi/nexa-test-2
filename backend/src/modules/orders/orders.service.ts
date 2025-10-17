import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateOrderDto, AssignOrderDto, CloseOrderDto } from '../../common/dto/order.dto';
import { DatabaseService } from '../../services/database.service';
import { RouteEngineService } from '../../services/route-engine.service';
import { AiDocumentorService } from '../../services/ai-documentor.service';

export enum OrderStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

@Injectable()
export class OrdersService {
  constructor(
    private databaseService: DatabaseService,
    private routeEngineService: RouteEngineService,
    private aiDocumentorService: AiDocumentorService,
  ) {}

  /**
   * Create a new order
   */
  async createOrder(createOrderDto: CreateOrderDto): Promise<any> {
    const order = {
      ...createOrderDto,
      status: OrderStatus.PENDING,
    };
    return await this.databaseService.createOrder(order);
  }

  /**
   * Get all orders with optional filtering
   */
  async getAllOrders(status?: OrderStatus): Promise<any[]> {
    const orders = this.databaseService.getOrders();
    if (status) {
      return orders.filter(order => order.status === status);
    }
    return orders;
  }

  /**
   * Get order by ID
   */
  async getOrderById(id: number): Promise<any> {
    const order = this.databaseService.getOrderById(id);
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  /**
   * Assign a master to an order (automatic or manual)
   */
  async assignOrder(id: number, assignOrderDto?: AssignOrderDto): Promise<any> {
    const order = await this.getOrderById(id);

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Only pending orders can be assigned');
    }

    let master;

    if (assignOrderDto?.masterId) {
      // Manual assignment
      master = this.databaseService.getMasterById(assignOrderDto.masterId);
      if (!master || !master.isActive) {
        throw new NotFoundException(`Active master with ID ${assignOrderDto.masterId} not found`);
      }
    } else {
      // Automatic assignment using Route Engine
      const assignment = await this.routeEngineService.findBestMaster(order);
      if (!assignment) {
        throw new BadRequestException('No available masters found for this order');
      }
      master = assignment.master;
    }

    // Update order
    const updatedOrder = this.databaseService.updateOrder(id, {
      assignedMasterId: master.id,
      status: OrderStatus.ASSIGNED,
    });

    return updatedOrder;
  }

  /**
   * Close an order with photo evidence
   */
  async closeOrder(id: number, closeOrderDto: CloseOrderDto): Promise<any> {
    const order = await this.getOrderById(id);

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Order is already completed');
    }

    if (order.status === OrderStatus.PENDING) {
      throw new BadRequestException('Order must be assigned before closing');
    }

    // Update order status
    const updatedOrder = this.databaseService.updateOrder(id, {
      status: OrderStatus.COMPLETED,
      completedAt: new Date().toISOString(),
    });

    // Update master statistics
    if (order.assignedMasterId) {
      const master = this.databaseService.getMasterById(order.assignedMasterId);
      if (master) {
        this.databaseService.updateMaster(order.assignedMasterId, {
          totalOrders: master.totalOrders + 1,
          completedOrders: master.completedOrders + 1,
        });
      }
    }

    return updatedOrder;
  }

  /**
   * Upload photo evidence for an order
   */
  async uploadPhotoEvidence(
    orderId: number,
    file: Express.Multer.File,
    metadata?: { latitude?: number; longitude?: number; description?: string },
  ): Promise<any> {
    const order = await this.getOrderById(orderId);

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot add photos to completed orders');
    }

    const photoMetadata = {
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      latitude: metadata?.latitude,
      longitude: metadata?.longitude,
      description: metadata?.description || `Photo evidence for order #${orderId}`,
      orderId,
    };

    const photo = this.databaseService.createPhoto(photoMetadata);

    return {
      message: 'Photo evidence uploaded successfully',
      photo,
    };
  }

  /**
   * Get order statistics
   */
  async getOrderStats(): Promise<{
    total: number;
    pending: number;
    assigned: number;
    completed: number;
    cancelled: number;
  }> {
    const orders = this.databaseService.getOrders();
    
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === OrderStatus.PENDING).length,
      assigned: orders.filter(o => o.status === OrderStatus.ASSIGNED).length,
      completed: orders.filter(o => o.status === OrderStatus.COMPLETED).length,
      cancelled: orders.filter(o => o.status === OrderStatus.CANCELLED).length,
    };
  }

  /**
   * Cancel an order
   */
  async cancelOrder(id: number): Promise<any> {
    const order = await this.getOrderById(id);

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed orders');
    }

    return this.databaseService.updateOrder(id, { status: OrderStatus.CANCELLED });
  }
}
