import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TimeSlot, TimeSlotSchema } from '../schemas/time-slot.schema';
import { SlotsService } from './slots.service';
import { SlotsController } from './slots.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: TimeSlot.name, schema: TimeSlotSchema }]),
  ],
  controllers: [SlotsController],
  providers: [SlotsService],
  exports: [MongooseModule],
})
export class SlotsModule {}
