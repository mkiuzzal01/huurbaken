import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CreateLeadDto } from './dto/create-lead.dto';
import { LeadsService } from './leads.service';

@ApiTags('Public Leads')
@Controller('leads')
export class LeadsPublicController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Submit a new property acquisition inquiry' })
  @ApiResponse({ status: 201, description: 'Property inquiry saved' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(@Body() dto: CreateLeadDto) {
    return this.leadsService.createPublicLead(dto);
  }
}
