import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TimeSlot, TimeSlotDocument } from '../schemas/time-slot.schema';
import { CreateSlotDto, QuerySlotsDto } from './dto/slot.dto';

@Injectable()
export class SlotsService {
  constructor(
    @InjectModel(TimeSlot.name) private slotModel: Model<TimeSlotDocument>,
  ) {}

  async create(dto: CreateSlotDto, staffUserId: string) {
    return this.slotModel.create({
      ...dto,
      bookedCount: 0,
      createdBy: new Types.ObjectId(staffUserId),
    });
  }

  async findAll(query: QuerySlotsDto) {
    const page = query.page || 1;
    const limit = query.limit || 6;
    const filter: Record<string, unknown> = {};

    if (query.department) {
      filter.department = { $regex: query.department, $options: 'i' };
    }
    if (query.date) {
      filter.date = query.date;
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.slotModel
        .find(filter)
        .sort({ date: 1, startTime: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.slotModel.countDocuments(filter),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async remove(id: string) {
    const deleted = await this.slotModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new NotFoundException('Time slot not found');
    }
    return { deleted: true, id };
  }
}
