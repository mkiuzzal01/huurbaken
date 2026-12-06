import { BadRequestException } from '@nestjs/common';
import { ParseObjectIdPipe } from './parse-object-id.pipe';

describe('ParseObjectIdPipe', () => {
  const pipe = new ParseObjectIdPipe();

  it('accepts valid 24-character MongoDB ObjectId strings', () => {
    const id = '507f1f77bcf86cd799439011';
    expect(pipe.transform(id)).toBe(id);
  });

  it('throws BadRequestException on invalid identifiers', () => {
    expect(() => pipe.transform('not-an-object-id')).toThrow(BadRequestException);
    expect(() => pipe.transform('12345')).toThrow(BadRequestException);
  });
});
