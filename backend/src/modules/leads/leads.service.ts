import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Lead,
  LeadActivityType,
  LeadStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLeadNoteDto } from './dto/create-lead-note.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { LeadQueryDto } from './dto/lead-query.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';

export interface PaginatedLeadsResponse {
  items: Lead[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  async createPublicLead(dto: CreateLeadDto): Promise<{
    id: string;
    status: LeadStatus;
    createdAt: Date;
    message: string;
  }> {
    const lead = await this.prisma.lead.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        propertyAddress: dto.propertyAddress,
        postalCode: dto.postalCode,
        city: dto.city,
        propertyType: dto.propertyType,
        numberOfUnits: dto.numberOfUnits,
        occupancyStatus: dto.occupancyStatus,
        estimatedValue: dto.estimatedValue ?? null,
        message: dto.message || null,
        privacyConsent: dto.privacyConsent,
        status: LeadStatus.NEW,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });

    await this.prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: LeadActivityType.CREATED,
        summary: 'Property inquiry submitted via website',
      },
    });

    return {
      ...lead,
      message: 'Property inquiry received',
    };
  }

  async findAll(query: LeadQueryDto): Promise<PaginatedLeadsResponse> {
    const where: Prisma.LeadWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.propertyType) {
      where.propertyType = query.propertyType;
    }

    if (query.dateFrom || query.dateTo) {
      where.createdAt = {};
      if (query.dateFrom) {
        where.createdAt.gte = new Date(query.dateFrom);
      }
      if (query.dateTo) {
        const end = new Date(query.dateTo);
        end.setUTCHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { city: { contains: query.search, mode: 'insensitive' } },
        { propertyAddress: { contains: query.search, mode: 'insensitive' } },
        { postalCode: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const orderBy: Prisma.LeadOrderByWithRelationInput = {
      [query.sortBy]: query.sortOrder,
    };

    const [items, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        orderBy,
        skip,
        take: query.limit,
      }),
      this.prisma.lead.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async findOne(id: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      include: {
        notes: {
          orderBy: { createdAt: 'desc' },
          include: {
            admin: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        activities: {
          orderBy: { createdAt: 'desc' },
          include: {
            admin: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with ID "${id}" not found`);
    }

    return lead;
  }

  async updateLead(id: string, adminId: string, dto: UpdateLeadDto): Promise<Lead> {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one field must be provided for update');
    }

    await this.ensureLeadExists(id);

    const [updated] = await Promise.all([
      this.prisma.lead.update({
        where: { id },
        data: dto,
      }),
      this.prisma.leadActivity.create({
        data: {
          leadId: id,
          adminId,
          type: LeadActivityType.UPDATED,
          summary: 'Lead information updated',
        },
      }),
    ]);

    return updated;
  }

  async updateStatus(
    id: string,
    adminId: string,
    dto: UpdateLeadStatusDto,
  ): Promise<Lead> {
    const existing = await this.prisma.lead.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new NotFoundException(`Lead with ID "${id}" not found`);
    }

    if (existing.status === dto.status) {
      return this.prisma.lead.findUniqueOrThrow({ where: { id } });
    }

    const [updated] = await Promise.all([
      this.prisma.lead.update({
        where: { id },
        data: { status: dto.status },
      }),
      this.prisma.leadActivity.create({
        data: {
          leadId: id,
          adminId,
          type: LeadActivityType.STATUS_CHANGED,
          summary: `Status changed from ${existing.status} to ${dto.status}`,
        },
      }),
    ]);

    return updated;
  }

  async deleteLead(id: string): Promise<{ id: string; deleted: boolean }> {
    await this.ensureLeadExists(id);
    await Promise.all([
      this.prisma.leadNote.deleteMany({ where: { leadId: id } }),
      this.prisma.leadActivity.deleteMany({ where: { leadId: id } }),
    ]);
    await this.prisma.lead.delete({ where: { id } });
    return { id, deleted: true };
  }

  async addNote(id: string, adminId: string, dto: CreateLeadNoteDto) {
    await this.ensureLeadExists(id);

    const [note] = await Promise.all([
      this.prisma.leadNote.create({
        data: {
          leadId: id,
          adminId,
          content: dto.content,
        },
        include: {
          admin: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      this.prisma.leadActivity.create({
        data: {
          leadId: id,
          adminId,
          type: LeadActivityType.NOTE_ADDED,
          summary: 'Internal note added',
        },
      }),
    ]);

    return note;
  }

  private async ensureLeadExists(id: string): Promise<void> {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!lead) {
      throw new NotFoundException(`Lead with ID "${id}" not found`);
    }
  }
}
