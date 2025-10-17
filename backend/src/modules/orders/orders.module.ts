import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { RouteEngineService } from '../../services/route-engine.service';
import { AiDocumentorService } from '../../services/ai-documentor.service';

@Module({
  imports: [
    MulterModule.register({
      dest: './uploads',
    }),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, RouteEngineService, AiDocumentorService],
  exports: [OrdersService],
})
export class OrdersModule {}
