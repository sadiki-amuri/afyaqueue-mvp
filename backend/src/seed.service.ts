import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { TimeSlot, TimeSlotDocument } from './schemas/time-slot.schema';
import {
  Appointment,
  AppointmentDocument,
  AppointmentStatus,
} from './schemas/appointment.schema';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(TimeSlot.name) private slotModel: Model<TimeSlotDocument>,
    @InjectModel(Appointment.name)
    private appointmentModel: Model<AppointmentDocument>,
  ) {}

  async onModuleInit() {
    const existingUsers = await this.userModel.countDocuments();
    if (existingUsers > 0) return;

    const passwordHash = await bcrypt.hash('Pass1234!', 10);
    const [staffUser, patientA] = await this.userModel.create([
      {
        fullName: 'Nurse Grace Mwangi',
        email: 'staff@afyaqueue.test',
        passwordHash,
        role: UserRole.STAFF,
      },
      {
        fullName: 'Brian Otieno',
        email: 'patient1@afyaqueue.test',
        passwordHash,
        role: UserRole.PATIENT,
      },
    ]);

    const slots = await this.slotModel.create([
      {
        date: '2027-01-12',
        startTime: '08:30',
        endTime: '09:00',
        department: 'General Consultation',
        capacity: 3,
        bookedCount: 1,
        createdBy: staffUser._id,
      },
      {
        date: '2027-01-12',
        startTime: '09:00',
        endTime: '09:30',
        department: 'General Consultation',
        capacity: 2,
        bookedCount: 0,
        createdBy: staffUser._id,
      },
      {
        date: '2027-01-12',
        startTime: '10:00',
        endTime: '10:30',
        department: 'Maternal & Child Health',
        capacity: 4,
        bookedCount: 0,
        createdBy: staffUser._id,
      },
      {
        date: '2027-01-12',
        startTime: '11:00',
        endTime: '11:30',
        department: 'Pharmacy Refill',
        capacity: 5,
        bookedCount: 0,
        createdBy: staffUser._id,
      },
    ]);

    await this.appointmentModel.create({
      patientId: patientA._id,
      slotId: slots[0]._id,
      reason: 'Follow-up general wellness check',
      status: AppointmentStatus.BOOKED,
    });

    console.log('Auto-seeded demo users and slots into empty database.');
  }
}
