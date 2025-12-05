import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { PaymentOrder } from './entities/payment-order.entity';
import { RefundOrder } from './entities/refund-order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentOrder, RefundOrder])],
  controllers: [PaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentModule { }
