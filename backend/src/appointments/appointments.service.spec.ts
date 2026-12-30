import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { AppointmentsService } from './appointments.service';
import {
  Appointment,
  AppointmentStatus,
} from '../schemas/appointment.schema';
import { TimeSlot } from '../schemas/time-slot.schema';
import { UserRole } from '../schemas/user.schema';

describe('AppointmentsService (Unit Tests)', () => {
  let service: AppointmentsService;

  const mockAppointmentModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
  };

  const mockSlotModel = {
    findOneAndUpdate: jest.fn(),
    exists: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: getModelToken(Appointment.name),
          useValue: mockAppointmentModel,
        },
        {
          provide: getModelToken(TimeSlot.name),
          useValue: mockSlotModel,
        },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
  });

  it('1. creates an appointment when slot has available capacity', async () => {
    const patientId = new Types.ObjectId().toString();
    const slotId = new Types.ObjectId().toString();

    mockAppointmentModel.findOne.mockResolvedValue(null);
    mockSlotModel.findOneAndUpdate.mockResolvedValue({ _id: slotId, bookedCount: 1 });
    mockAppointmentModel.create.mockResolvedValue({
      _id: new Types.ObjectId(),
      patientId,
      slotId,
      reason: 'Routine checkup',
      status: AppointmentStatus.BOOKED,
    });

    const result = await service.create({ slotId, reason: 'Routine checkup' }, patientId);
    expect(result.status).toBe(AppointmentStatus.BOOKED);
    expect(mockSlotModel.findOneAndUpdate).toHaveBeenCalledTimes(1);
  });

  it('2. throws ConflictException if patient already booked the same slot', async () => {
    const patientId = new Types.ObjectId().toString();
    const slotId = new Types.ObjectId().toString();

    mockAppointmentModel.findOne.mockResolvedValue({ _id: 'existing' });

    await expect(
      service.create({ slotId, reason: 'Duplicate booking' }, patientId),
    ).rejects.toThrow(ConflictException);
  });

  it('3. throws ConflictException when time slot is already at full capacity', async () => {
    const patientId = new Types.ObjectId().toString();
    const slotId = new Types.ObjectId().toString();

    mockAppointmentModel.findOne.mockResolvedValue(null);
    mockSlotModel.findOneAndUpdate.mockResolvedValue(null);
    mockSlotModel.exists.mockResolvedValue({ _id: slotId });

    await expect(
      service.create({ slotId, reason: 'Late booking' }, patientId),
    ).rejects.toThrow(ConflictException);
  });

  it('4. throws NotFoundException when time slot ID does not exist', async () => {
    const patientId = new Types.ObjectId().toString();
    const slotId = new Types.ObjectId().toString();

    mockAppointmentModel.findOne.mockResolvedValue(null);
    mockSlotModel.findOneAndUpdate.mockResolvedValue(null);
    mockSlotModel.exists.mockResolvedValue(null);

    await expect(
      service.create({ slotId, reason: 'Missing slot' }, patientId),
    ).rejects.toThrow(NotFoundException);
  });

  it('5. blocks a patient from reading another patient’s appointment (403 Forbidden)', async () => {
    const ownerId = new Types.ObjectId();
    const intruderId = new Types.ObjectId().toString();
    const appointmentId = new Types.ObjectId().toString();

    mockAppointmentModel.findById.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            _id: appointmentId,
            patientId: ownerId,
            reason: 'Private visit',
          }),
        }),
      }),
    });

    await expect(
      service.findOne(appointmentId, { userId: intruderId, role: UserRole.PATIENT }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('6. releases slot capacity when a booked appointment is cancelled', async () => {
    const patientId = new Types.ObjectId();
    const slotId = new Types.ObjectId();
    const saveMock = jest.fn().mockResolvedValue({ status: AppointmentStatus.CANCELLED });

    mockAppointmentModel.findById.mockResolvedValue({
      _id: new Types.ObjectId(),
      patientId,
      slotId,
      status: AppointmentStatus.BOOKED,
      save: saveMock,
    });

    await service.updateStatus(
      new Types.ObjectId().toString(),
      AppointmentStatus.CANCELLED,
      { userId: patientId.toString(), role: UserRole.PATIENT },
    );

    expect(mockSlotModel.findByIdAndUpdate).toHaveBeenCalledWith(slotId, {
      $inc: { bookedCount: -1 },
    });
    expect(saveMock).toHaveBeenCalled();
  });
});
