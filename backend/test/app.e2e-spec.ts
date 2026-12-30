import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../src/auth/auth.module';
import { SlotsModule } from '../src/slots/slots.module';
import { AppointmentsModule } from '../src/appointments/appointments.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';

describe('AfyaQueue Workflow (e2e)', () => {
  let app: INestApplication;
  let connection: Connection;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        MongooseModule.forRoot('mongodb://localhost:27017/afyaqueue_e2e_test'),
        AuthModule,
        SlotsModule,
        AppointmentsModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    connection = moduleFixture.get<Connection>(getConnectionToken());
    await connection.dropDatabase();
  });

  afterAll(async () => {
    if (connection) {
      await connection.dropDatabase();
      await connection.close();
    }
    await app.close();
  });

  it('completes end-to-end workflow: staff creates slot -> patient books -> intruder gets 403 -> staff completes', async () => {
    // 1. Register Staff & two Patients
    const staffRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: 'Nurse Test',
        email: 'staff.e2e@afyaqueue.test',
        password: 'Password123',
        role: 'staff',
      })
      .expect(201);
    const staffToken = staffRes.body.accessToken;

    const patientARes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: 'Patient Alpha',
        email: 'alpha.e2e@afyaqueue.test',
        password: 'Password123',
        role: 'patient',
      })
      .expect(201);
    const patientAToken = patientARes.body.accessToken;

    const patientBRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        fullName: 'Patient Beta',
        email: 'beta.e2e@afyaqueue.test',
        password: 'Password123',
        role: 'patient',
      })
      .expect(201);
    const patientBToken = patientBRes.body.accessToken;

    // 2. Staff creates a time slot
    const slotRes = await request(app.getHttpServer())
      .post('/slots')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        date: '2027-01-15',
        startTime: '10:00',
        endTime: '10:30',
        department: 'General Consultation',
        capacity: 2,
      })
      .expect(201);
    const slotId = slotRes.body._id;

    // 3. Patient A books the slot
    const bookingRes = await request(app.getHttpServer())
      .post('/appointments')
      .set('Authorization', `Bearer ${patientAToken}`)
      .send({
        slotId,
        reason: 'Fever and headache consultation',
      })
      .expect(201);
    const appointmentId = bookingRes.body._id;

    // 4. Patient B tries to view Patient A's appointment -> 403 Forbidden (C6)
    await request(app.getHttpServer())
      .get(`/appointments/${appointmentId}`)
      .set('Authorization', `Bearer ${patientBToken}`)
      .expect(403);

    // 5. Staff marks appointment as completed
    const completeRes = await request(app.getHttpServer())
      .patch(`/appointments/${appointmentId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'completed' })
      .expect(200);
    expect(completeRes.body.status).toBe('completed');
  });
});
