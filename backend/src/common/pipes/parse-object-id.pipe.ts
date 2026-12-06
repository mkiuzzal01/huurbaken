import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

/**
 * Validates that a route parameter is a valid 24-character MongoDB ObjectId.
 */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!OBJECT_ID_REGEX.test(value)) {
      throw new BadRequestException(`Invalid resource identifier: "${value}"`);
    }
    return value;
  }
}
