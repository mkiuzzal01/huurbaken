import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import type { AuthenticatedAdmin } from '../../common/types/auth.types';
import { CreateLeadNoteDto } from './dto/create-lead-note.dto';
import { LeadQueryDto } from './dto/lead-query.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { LeadsService } from './leads.service';

@ApiTags('Admin Leads')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('admin/leads')
export class LeadsAdminController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  @ApiOperation({ summary: 'List property leads with filtering, sorting, and pagination' })
  @ApiResponse({ status: 200, description: 'Paginated leads list' })
  async findAll(@Query() query: LeadQueryDto) {
    return this.leadsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get detailed property lead, notes, and activity history' })
  @ApiResponse({ status: 200, description: 'Lead details' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.leadsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update property lead fields' })
  @ApiResponse({ status: 200, description: 'Lead updated' })
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: UpdateLeadDto,
  ) {
    return this.leadsService.updateLead(id, admin.id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update property lead status and log activity' })
  @ApiResponse({ status: 200, description: 'Lead status updated' })
  async updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: UpdateLeadStatusDto,
  ) {
    return this.leadsService.updateStatus(id, admin.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a property lead' })
  @ApiResponse({ status: 200, description: 'Lead deleted' })
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.leadsService.deleteLead(id);
  }

  @Post(':id/notes')
  @ApiOperation({ summary: 'Add an internal note to a property lead' })
  @ApiResponse({ status: 201, description: 'Internal note added' })
  async addNote(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: CreateLeadNoteDto,
  ) {
    return this.leadsService.addNote(id, admin.id, dto);
  }
}
