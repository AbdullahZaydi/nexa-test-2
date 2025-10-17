import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OrdersModule } from './modules/orders/orders.module';
import { MastersModule } from './modules/masters/masters.module';
import { PhotosModule } from './modules/photos/photos.module';
import { DatabaseService } from './services/database.service';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    OrdersModule,
    MastersModule,
    PhotosModule,
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class AppModule {}
