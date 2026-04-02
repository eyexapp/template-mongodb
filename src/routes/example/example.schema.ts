import { z } from 'zod';
import type { BaseDocument } from '../../core/types.js';

/** User document interface */
export interface UserDocument extends BaseDocument {
  name: string;
  email: string;
}

/** Zod schema for creating a user */
export const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
});

/** Zod schema for updating a user */
export const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email('Invalid email address').optional(),
});

/** Zod schema for ID param */
export const idParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid ObjectId'),
});

/** Zod schema for pagination query */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
