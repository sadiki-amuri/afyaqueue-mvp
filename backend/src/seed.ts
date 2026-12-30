import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { AppModule } from './app.module';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { TimeSlot, TimeSlotDocument } from './schemas/time-slot.schema';
import {
  Appointment,
  AppointmentDocument,
  AppointmentStatus,
} from './schemas/appointment.schema';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
  const slotModel = app.get<Model<TimeSlotDocument>>(getModelToken(TimeSlot.name));
  const appointmentModel = app.get<Model<AppointmentDocument>>(
    getModelToken(Appointment.name),
  );

  await Promise.all([
    userModel.deleteMany({}),
    slotModel.deleteMany({}),
    appointmentModel.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Pass1234!', 10);

  const [staffUser, patientA, patientB] = await userModel.create([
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
    {
      fullName: 'Fatuma Hassan',
      email: 'patient2@afyaqueue.test',
      passwordHash,
      role: UserRole.PATIENT,
    },
  ]);

  const slots = await slotModel.create([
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
    {
      date: '2027-01-13',
      startTime: '09:30',
      endTime: '10:00',
      department: 'Laboratory & Diagnostics',
      capacity: 3,
      bookedCount: 0,
      createdBy: staffUser._id,
    },
    {
      date: '2027-01-13',
      startTime: '14:00',
      endTime: '14:30',
      department: 'General Consultation',
      capacity: 2,
      bookedCount: 0,
      createdBy: staffUser._id,
    },
    {
      date: '2027-01-14',
      startTime: '10:00',
      endTime: '10:30',
      department: 'Dental & Eye Clinic',
      capacity: 2,
      bookedCount: 0,
      createdBy: staffUser._id,
    },
  ]);

  await appointmentModel.create({
    patientId: patientA._id,
    slotId: slots[0]._id,
    reason: 'Follow-up general wellness check',
    status: AppointmentStatus.BOOKED,
  });

  console.log('Seed completed successfully!');
  console.log('Staff login:   staff@afyaqueue.test / Pass1234!');
  console.log('Patient login: patient1@afyaqueue.test / Pass1234!');
  await app.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
