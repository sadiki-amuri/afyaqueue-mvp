import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Appointment,
  AppointmentDocument,
  AppointmentStatus,
} from '../schemas/appointment.schema';
import { TimeSlot, TimeSlotDocument } from '../schemas/time-slot.schema';
import { UserRole } from '../schemas/user.schema';
import { CreateAppointmentDto } from './dto/appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectModel(Appointment.name)
    private appointmentModel: Model<AppointmentDocument>,
    @InjectModel(TimeSlot.name)
    private slotModel: Model<TimeSlotDocument>,
  ) {}

  async create(dto: CreateAppointmentDto, patientId: string) {
    // Prevent duplicate active booking by the same patient for the same slot
    const existing = await this.appointmentModel.findOne({
      patientId: new Types.ObjectId(patientId),
      slotId: new Types.ObjectId(dto.slotId),
      status: AppointmentStatus.BOOKED,
    });
    if (existing) {
      throw new ConflictException('You have already booked this time slot');
    }

    // Atomic conditional increment prevents overbooking capacity
    const updatedSlot = await this.slotModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(dto.slotId),
        $expr: { $lt: ['$bookedCount', '$capacity'] },
      },
      { $inc: { bookedCount: 1 } },
      { new: true },
    );

    if (!updatedSlot) {
      const slotExists = await this.slotModel.exists({ _id: dto.slotId });
      if (!slotExists) {
        throw new NotFoundException('Time slot not found');
      }
      throw new ConflictException('This time slot is already full');
    }

    return this.appointmentModel.create({
      patientId: new Types.ObjectId(patientId),
      slotId: new Types.ObjectId(dto.slotId),
      reason: dto.reason,
      status: AppointmentStatus.BOOKED,
    });
  }

  async findAllForUser(user: { userId: string; role: string }) {
    const filter =
      user.role === UserRole.STAFF
        ? {}
        : { patientId: new Types.ObjectId(user.userId) };

    return this.appointmentModel
      .find(filter)
      .populate('slotId')
      .populate('patientId', 'fullName email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string, user: { userId: string; role: string }) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid appointment ID');
    }

    const appointment = await this.appointmentModel
      .findById(id)
      .populate('slotId')
      .populate('patientId', 'fullName email')
      .exec();

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    const ownerId =
      (appointment.patientId as unknown as { _id?: Types.ObjectId })?._id?.toString() ||
      appointment.patientId.toString();

    if (user.role !== UserRole.STAFF && ownerId !== user.userId) {
      throw new ForbiddenException('You cannot view another patient’s appointment');
    }

    return appointment;
  }

  async updateStatus(
    id: string,
    status: AppointmentStatus,
    user: { userId: string; role: string },
  ) {
    const appointment = await this.appointmentModel.findById(id);
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    const isOwner = appointment.patientId.toString() === user.userId;

    if (user.role === UserRole.PATIENT) {
      if (!isOwner) {
        throw new ForbiddenException('You cannot modify another patient’s appointment');
      }
      if (status !== AppointmentStatus.CANCELLED) {
        throw new ForbiddenException('Patients can only cancel their appointments');
      }
    }

    if (
      appointment.status === AppointmentStatus.BOOKED &&
      status === AppointmentStatus.CANCELLED
    ) {
      await this.slotModel.findByIdAndUpdate(appointment.slotId, {
        $inc: { bookedCount: -1 },
      });
    }

    appointment.status = status;
    return appointment.save();
  }

  async remove(id: string, user: { userId: string; role: string }) {
    const appointment = await this.appointmentModel.findById(id);
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    if (
      user.role !== UserRole.STAFF &&
      appointment.patientId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You cannot delete another patient’s appointment');
    }

    if (appointment.status === AppointmentStatus.BOOKED) {
      await this.slotModel.findByIdAndUpdate(appointment.slotId, {
        $inc: { bookedCount: -1 },
      });
    }

    await appointment.deleteOne();
    return { deleted: true, id };
  }
}
