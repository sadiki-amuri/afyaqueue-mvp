import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SlotsService } from './slots.service';
import { CreateSlotDto, QuerySlotsDto } from './dto/slot.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../schemas/user.schema';

@ApiTags('Slots')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('slots')
export class SlotsController {
  constructor(private readonly slotsService: SlotsService) {}

  @Post()
  @Roles(UserRole.STAFF)
  create(
    @Body() dto: CreateSlotDto,
    @Req() req: { user: { userId: string } },
  ) {
    return this.slotsService.create(dto, req.user.userId);
  }

  @Get()
  findAll(@Query() query: QuerySlotsDto) {
    return this.slotsService.findAll(query);
  }

  @Delete(':id')
  @Roles(UserRole.STAFF)
  remove(@Param('id') id: string) {
    return this.slotsService.remove(id);
  }
}
