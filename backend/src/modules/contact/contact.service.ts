import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  async createMessage(dto: CreateContactMessageDto): Promise<{
    id: string;
    createdAt: Date;
    message: string;
  }> {
    const saved = await this.prisma.contactMessage.create({
      data: {
        name: dto.name,
        email: dto.email,
        subject: dto.subject,
        message: dto.message,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    return {
      ...saved,
      message: 'Contact message received',
    };
  }
}
