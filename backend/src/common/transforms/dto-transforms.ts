import { TransformFnParams } from 'class-transformer';

/** Trims surrounding whitespace on string DTO inputs. */
export const trimStringValue = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

/** Trims surrounding whitespace and normalizes email DTO inputs to lowercase. */
export const normalizeEmailValue = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;
