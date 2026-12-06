import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

@ApiTags('Root')
@Controller()
export class AppController {
  @Get()
  @SkipThrottle()
  @ApiOperation({ summary: 'API root status and useful links' })
  @ApiResponse({ status: 200, description: 'API metadata returned' })
  getRoot(): {
    service: string;
    status: string;
    health: string;
    docs: string;
  } {
    return {
      service: 'Huurbaken REST API',
      status: 'running',
      health: '/api/health',
      docs: '/api/docs',
    };
  }
}
