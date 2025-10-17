import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto, AssignOrderDto, CloseOrderDto } from '../../common/dto/order.dto';
import { Order, OrderStatus } from '../../entities/order.entity';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  @ApiResponse({ status: 201, description: 'Order created successfully', type: Order })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<Order> {
    return await this.ordersService.createOrder(createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all orders' })
  @ApiResponse({ status: 200, description: 'List of orders', type: [Order] })
  async getAllOrders(@Query('status') status?: OrderStatus): Promise<Order[]> {
    return await this.ordersService.getAllOrders(status);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get order statistics' })
  @ApiResponse({ status: 200, description: 'Order statistics' })
  async getOrderStats() {
    return await this.ordersService.getOrderStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiResponse({ status: 200, description: 'Order details', type: Order })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async getOrderById(@Param('id', ParseIntPipe) id: number): Promise<Order> {
    return await this.ordersService.getOrderById(id);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Assign master to order' })
  @ApiResponse({ status: 200, description: 'Order assigned successfully', type: Order })
  @ApiResponse({ status: 400, description: 'Invalid assignment request' })
  @ApiResponse({ status: 404, description: 'Order or master not found' })
  async assignOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignOrderDto?: AssignOrderDto,
  ): Promise<Order> {
    return await this.ordersService.assignOrder(id, assignOrderDto);
  }

  @Post(':id/close')
  @ApiOperation({ summary: 'Close order with completion details' })
  @ApiResponse({ status: 200, description: 'Order closed successfully', type: Order })
  @ApiResponse({ status: 400, description: 'Invalid close request' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async closeOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() closeOrderDto: CloseOrderDto,
  ): Promise<Order> {
    return await this.ordersService.closeOrder(id, closeOrderDto);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel an order' })
  @ApiResponse({ status: 200, description: 'Order cancelled successfully', type: Order })
  @ApiResponse({ status: 400, description: 'Cannot cancel order' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async cancelOrder(@Param('id', ParseIntPipe) id: number): Promise<Order> {
    return await this.ordersService.cancelOrder(id);
  }

  @Post(':id/photos')
  @UseInterceptors(FileInterceptor('photo'))
  @ApiOperation({ summary: 'Upload photo evidence for order' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        photo: {
          type: 'string',
          format: 'binary',
          description: 'Photo file',
        },
        latitude: {
          type: 'number',
          description: 'GPS latitude',
        },
        longitude: {
          type: 'number',
          description: 'GPS longitude',
        },
        description: {
          type: 'string',
          description: 'Photo description',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Photo uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid upload request' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async uploadPhotoEvidence(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() metadata?: { latitude?: number; longitude?: number; description?: string },
  ) {
    return await this.ordersService.uploadPhotoEvidence(id, file, metadata);
  }
}
