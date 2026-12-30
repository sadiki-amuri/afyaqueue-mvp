import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { AppointmentStatus } from '../../schemas/appointment.schema';

export class CreateAppointmentDto {
  @ApiProperty({ example: '6773a1b2c3d4e5f6a7b8c9d0' })
  @IsMongoId()
  slotId: string;

  @ApiProperty({ example: 'Routine blood pressure checkup', maxLength: 200 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  reason: string;
}

export class UpdateAppointmentStatusDto {
  @ApiProperty({ enum: AppointmentStatus, example: AppointmentStatus.COMPLETED })
  @IsEnum(AppointmentStatus)
  status: AppointmentStatus;
}
